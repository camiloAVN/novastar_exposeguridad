import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { buildLeadsWorkbook } from "@/lib/leads-workbook";

// exceljs es un paquete de Node: no funciona en el runtime edge.
export const runtime = "nodejs";

/**
 * POST /api/leads/export — solo administradores.
 *
 * Devuelve un .xlsx ya formateado (ver `@/lib/leads-workbook`). Recibe
 * `{ ids }` con los leads que el panel tiene filtrados en pantalla; si no
 * llega esa lista exporta todos.
 */
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { ok: false, message: "No autorizado" },
      { status: 401 },
    );
  }

  let ids: string[] | undefined;
  try {
    const body = await request.json();
    if (Array.isArray(body?.ids)) {
      ids = body.ids.filter((id: unknown) => typeof id === "string");
    }
  } catch {
    // Sin cuerpo válido se exporta todo.
  }

  const leads = await prisma.lead.findMany({
    where: ids ? { id: { in: ids } } : undefined,
    orderBy: { createdAt: "desc" },
  });

  const libro = await buildLeadsWorkbook(leads);
  const buffer = await libro.xlsx.writeBuffer();
  const nombre = `leads-novastar-${new Date().toISOString().slice(0, 10)}.xlsx`;

  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${nombre}"`,
      "Cache-Control": "no-store",
    },
  });
}
