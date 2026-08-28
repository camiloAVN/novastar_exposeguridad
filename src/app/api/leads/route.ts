import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { leadSchema, zodErrorToFieldErrors } from "@/lib/validations";
import { getProductLabel } from "@/data/products";

/**
 * Producto que se guarda cuando el lead no trae ninguno.
 *
 * El formulario ya no pregunta por el producto: el slug solo llega cuando el
 * visitante entra desde la ficha de un producto. El resto de leads quedan
 * con este valor, que ya existe en el catálogo y sigue siendo filtrable
 * desde el dashboard.
 */
const PRODUCTO_POR_DEFECTO = "asesoria-general";

/**
 * POST /api/leads — público.
 *
 * Sin límite por IP y sin correo automático: el equipo comercial contacta a
 * mano y además carga leads desde su propia tabla. Solo queda el honeypot,
 * que no molesta a nadie real.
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

  const productSlug = data.productSlug ?? PRODUCTO_POR_DEFECTO;
  const productName = getProductLabel(productSlug);

  let lead;
  try {
    lead = await prisma.lead.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        company: data.company,
        productSlug,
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

  return NextResponse.json(
    {
      ok: true,
      message: "¡Listo! Recibimos tu solicitud y te contactaremos muy pronto.",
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
