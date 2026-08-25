import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Inbox, MailCheck, PhoneCall, TrendingUp } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Resumen",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const session = await auth();

  const since = new Date();
  since.setDate(since.getDate() - 7);

  const [total, nuevos, ultimaSemana, correosEnviados, porProducto, recientes] =
    await Promise.all([
      prisma.lead.count(),
      prisma.lead.count({ where: { status: "NUEVO" } }),
      prisma.lead.count({ where: { createdAt: { gte: since } } }),
      prisma.lead.count({ where: { emailSent: true } }),
      prisma.lead.groupBy({
        by: ["productName"],
        _count: { productName: true },
        orderBy: { _count: { productName: "desc" } },
        take: 5,
      }),
      prisma.lead.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          name: true,
          email: true,
          productName: true,
          createdAt: true,
        },
      }),
    ]);

  const cards = [
    { label: "Leads totales", value: total, icon: Inbox },
    { label: "Sin contactar", value: nuevos, icon: PhoneCall },
    { label: "Últimos 7 días", value: ultimaSemana, icon: TrendingUp },
    { label: "Correos enviados", value: correosEnviados, icon: MailCheck },
  ];

  return (
    <main className="px-5 pt-24 pb-12 lg:px-10 lg:pt-10">
      <header>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
          Hola, {session?.user?.name?.split(" ")[0] ?? "administrador"}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Este es el estado actual de las solicitudes recibidas en la landing.
        </p>
      </header>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-night-700 bg-night-900 p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{label}</p>
              <Icon className="h-4 w-4 text-nova-400" />
            </div>
            <p className="mt-3 text-3xl font-extrabold text-white">{value}</p>
          </div>
        ))}
      </section>

      <section className="mt-8 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-night-700 bg-night-900 p-6">
          <h2 className="text-base font-bold text-white">
            Productos más solicitados
          </h2>
          {porProducto.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Aún no hay datos.</p>
          ) : (
            <ul className="mt-5 space-y-3.5">
              {porProducto.map((item) => {
                const count = item._count.productName;
                const percent = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <li key={item.productName}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-300">{item.productName}</span>
                      <span className="font-mono text-slate-500">
                        {count} · {percent}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-night-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-nova-500 to-plasma-400"
                        style={{ width: `${Math.max(percent, 3)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-night-700 bg-night-900 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Últimos leads</h2>
            <Link
              href="/dashboard/leads"
              className="flex items-center gap-1 text-xs font-medium text-nova-300 hover:text-nova-100"
            >
              Ver todos
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recientes.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Todavía no se ha registrado ninguna solicitud.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-night-800">
              {recientes.map((lead) => (
                <li
                  key={lead.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {lead.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {lead.productName}
                    </p>
                  </div>
                  <time className="shrink-0 text-xs text-slate-600">
                    {lead.createdAt.toLocaleDateString("es-CO", {
                      day: "2-digit",
                      month: "short",
                    })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
