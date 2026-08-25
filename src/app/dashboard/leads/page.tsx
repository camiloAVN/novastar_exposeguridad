import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { LeadsTable } from "@/components/dashboard/leads-table";
import type { LeadRow } from "@/store/leads-store";

export const metadata: Metadata = {
  title: "Leads",
  robots: { index: false, follow: false },
};

// Siempre datos frescos: es un panel operativo.
export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
  });

  const rows: LeadRow[] = leads.map((lead) => ({
    id: lead.id,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    productSlug: lead.productSlug,
    productName: lead.productName,
    message: lead.message,
    status: lead.status,
    notes: lead.notes,
    emailSent: lead.emailSent,
    createdAt: lead.createdAt.toISOString(),
  }));

  return (
    <main className="px-5 pt-24 pb-12 lg:px-10 lg:pt-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Leads
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Personas que llenaron el formulario de contacto de la landing.
          </p>
        </div>
        <p className="rounded-full border border-night-700 bg-night-900 px-4 py-2 text-sm text-slate-400">
          <span className="font-bold text-white">{rows.length}</span> registro
          {rows.length === 1 ? "" : "s"}
        </p>
      </header>

      <LeadsTable initialLeads={rows} />
    </main>
  );
}
