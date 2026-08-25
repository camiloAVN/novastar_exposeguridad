import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { leadUpdateSchema, zodErrorToFieldErrors } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

/** PATCH /api/leads/[id] — cambia el estado o las notas de un lead. */
export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ ok: false, message: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Cuerpo de la petición inválido" },
      { status: 400 },
    );
  }

  const parsed = leadUpdateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, errors: zodErrorToFieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "El lead no existe" },
      { status: 404 },
    );
  }

  const lead = await prisma.lead.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ ok: true, lead });
}

/** DELETE /api/leads/[id] — elimina un lead. */
export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ ok: false, message: "No autorizado" }, { status: 401 });
  }

  const { id } = await params;

  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { ok: false, message: "El lead no existe" },
      { status: 404 },
    );
  }

  await prisma.lead.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
