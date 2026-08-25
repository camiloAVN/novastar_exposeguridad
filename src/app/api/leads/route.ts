import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { leadSchema, zodErrorToFieldErrors } from "@/lib/validations";
import { getProductLabel } from "@/data/products";
import { sendLeadThankYouEmail, sendSalesNotification } from "@/lib/mail";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Cuantos envios se permiten por IP y en cuanto tiempo.
 *
 * OJO con bajarlo: en una feria decenas de visitantes salen por la MISMA IP
 * (el WiFi del recinto o el NAT del operador movil). Un limite pensado para
 * "una persona = una IP" deja fuera a gente real. El limite sigue existiendo
 * para frenar bots, pero holgado.
 */
const LEAD_LIMIT = Number(process.env.LEAD_RATE_LIMIT) || 30;
const LEAD_WINDOW_MS =
  (Number(process.env.LEAD_RATE_WINDOW_MINUTES) || 10) * 60 * 1000;

/**
 * POST /api/leads — público.
 *
 * Flujo pedido: primero se guarda el lead en la base de datos y solo
 * después se intenta enviar el correo. Si el correo falla, el lead ya
 * quedó registrado y el fallo se refleja en `emailSent`.
 */
export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Cuerpo de la petición inválido" },
      { status: 400 },
    );
  }

  const parsed = leadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Revisa los datos del formulario",
        errors: zodErrorToFieldErrors(parsed.error),
      },
      { status: 422 },
    );
  }

  const data = parsed.data;

  // Campo trampa: los bots suelen llenar todos los inputs.
  if (data.website) {
    return NextResponse.json(
      { ok: true, message: "Solicitud recibida" },
      { status: 201 },
    );
  }

  const ip = getClientIp(request);
  const limit = rateLimit(`lead:${ip}`, {
    limit: LEAD_LIMIT,
    windowMs: LEAD_WINDOW_MS,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: `Demasiadas solicitudes. Intenta de nuevo en ${Math.ceil(
          limit.retryAfterSeconds / 60,
        )} minuto(s).`,
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const productName = getProductLabel(data.productSlug);

  // 1) Guardar en base de datos
  let lead;
  try {
    lead = await prisma.lead.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        productSlug: data.productSlug,
        productName,
        message: data.message,
      },
    });
  } catch (error) {
    console.error("[leads] error guardando el lead:", error);
    return NextResponse.json(
      {
        ok: false,
        message:
          "No pudimos guardar tu solicitud. Inténtalo de nuevo en unos minutos.",
      },
      { status: 500 },
    );
  }

  // 2) Enviar el correo de agradecimiento
  const emailResult = await sendLeadThankYouEmail({
    to: lead.email,
    name: lead.name,
    productName: lead.productName,
    productSlug: lead.productSlug,
  });

  if (emailResult.sent) {
    await prisma.lead.update({
      where: { id: lead.id },
      data: { emailSent: true, emailMessageId: emailResult.messageId },
    });
  } else {
    console.warn(`[leads] correo no enviado (${lead.email}):`, emailResult.reason);
  }

  // 3) Aviso interno al equipo comercial (no bloquea la respuesta)
  void sendSalesNotification({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company ?? undefined,
    productName: lead.productName,
    message: lead.message ?? undefined,
  });

  return NextResponse.json(
    {
      ok: true,
      message: emailResult.sent
        ? "¡Listo! Te enviamos un correo de confirmación."
        : "¡Listo! Recibimos tu solicitud y te contactaremos muy pronto.",
      emailSent: emailResult.sent,
      leadId: lead.id,
    },
    { status: 201 },
  );
}

/** GET /api/leads — solo administradores autenticados. */
export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ ok: false, message: "No autorizado" }, { status: 401 });
  }

  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ ok: true, leads });
}
