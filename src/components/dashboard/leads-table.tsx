"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Download,
  Loader2,
  Mail,
  MailWarning,
  Phone,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { PRODUCT_OPTIONS } from "@/data/products";
import {
  selectFilteredLeads,
  useLeadsStore,
  type LeadRow,
  type LeadStatus,
} from "@/store/leads-store";

const STATUS_META: Record<
  LeadStatus,
  { label: string; className: string }
> = {
  NUEVO: {
    label: "Nuevo",
    className: "border-nova-400/40 bg-nova-400/15 text-nova-300",
  },
  CONTACTADO: {
    label: "Contactado",
    className: "border-blue-400/40 bg-blue-400/15 text-blue-300",
  },
  EN_PROCESO: {
    label: "En proceso",
    className: "border-amber-400/40 bg-amber-400/15 text-amber-300",
  },
  CERRADO: {
    label: "Cerrado",
    className: "border-emerald-400/40 bg-emerald-400/15 text-emerald-300",
  },
  DESCARTADO: {
    label: "Descartado",
    className: "border-slate-500/40 bg-slate-500/15 text-slate-400",
  },
};

const STATUSES = Object.keys(STATUS_META) as LeadStatus[];

export function LeadsTable({ initialLeads }: { initialLeads: LeadRow[] }) {
  const store = useLeadsStore();
  const {
    setLeads,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    productFilter,
    setProductFilter,
    resetFilters,
    selectedLeadId,
    selectLead,
    updateLead,
    removeLead,
    updatingId,
    setUpdating,
  } = store;

  const [error, setError] = useState<string | null>(null);

  // Hidrata el store con los datos que llegaron del servidor.
  useEffect(() => {
    setLeads(initialLeads);
  }, [initialLeads, setLeads]);

  const filtered = useMemo(() => selectFilteredLeads(store), [store]);

  const selectedLead =
    filtered.find((lead) => lead.id === selectedLeadId) ??
    store.leads.find((lead) => lead.id === selectedLeadId) ??
    null;

  async function changeStatus(id: string, status: LeadStatus) {
    setUpdating(id);
    setError(null);
    const previous = store.leads.find((lead) => lead.id === id)?.status;
    updateLead(id, { status }); // actualización optimista

    try {
      const response = await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("respuesta no ok");
    } catch {
      if (previous) updateLead(id, { status: previous });
      setError("No se pudo actualizar el estado. Inténtalo de nuevo.");
    } finally {
      setUpdating(null);
    }
  }

  async function deleteLead(id: string) {
    setUpdating(id);
    setError(null);
    try {
      const response = await fetch(`/api/leads/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("respuesta no ok");
      removeLead(id);
    } catch {
      setError("No se pudo eliminar el lead.");
    } finally {
      setUpdating(null);
    }
  }

  function exportCsv() {
    const headers = [
      "Nombre",
      "Correo",
      "Teléfono",
      "Empresa",
      "Producto",
      "Mensaje",
      "Estado",
      "Correo enviado",
      "Fecha",
    ];

    const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;

    const csv = [
      headers.join(","),
      ...filtered.map((lead) =>
        [
          lead.name,
          lead.email,
          lead.phone,
          lead.company ?? "",
          lead.productName,
          lead.message ?? "",
          STATUS_META[lead.status].label,
          lead.emailSent ? "Sí" : "No",
          new Date(lead.createdAt).toLocaleString("es-CO"),
        ]
          .map((value) => escape(String(value)))
          .join(","),
      ),
    ].join("\r\n");

    const blob = new Blob([`﻿${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `leads-novastar-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const hasFilters =
    search !== "" || statusFilter !== "TODOS" || productFilter !== "TODOS";

  return (
    <section className="mt-8">
      {/* Filtros */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nombre, correo, teléfono o empresa…"
            className="w-full rounded-xl border border-night-700 bg-night-900 py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-slate-600 focus:border-nova-400 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as LeadStatus | "TODOS")
          }
          className="rounded-xl border border-night-700 bg-night-900 px-4 py-2.5 text-sm text-white focus:border-nova-400 focus:outline-none"
        >
          <option value="TODOS">Todos los estados</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_META[status].label}
            </option>
          ))}
        </select>

        <select
          value={productFilter}
          onChange={(event) => setProductFilter(event.target.value)}
          className="rounded-xl border border-night-700 bg-night-900 px-4 py-2.5 text-sm text-white focus:border-nova-400 focus:outline-none"
        >
          <option value="TODOS">Todos los productos</option>
          {PRODUCT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="flex items-center justify-center gap-2 rounded-xl border border-night-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-nova-400/60 hover:text-nova-300 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          CSV
        </button>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={resetFilters}
          className="mt-3 text-xs text-slate-500 underline-offset-4 hover:text-nova-300 hover:underline"
        >
          Limpiar filtros ({filtered.length} de {store.leads.length})
        </button>
      )}

      {error && (
        <p className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      {/* Tabla (escritorio) */}
      <div className="mt-5 hidden overflow-hidden rounded-2xl border border-night-700 lg:block">
        <table className="w-full text-left">
          <thead className="bg-night-900">
            <tr>
              <Th>Contacto</Th>
              <Th>Empresa</Th>
              <Th>Producto de interés</Th>
              <Th>Estado</Th>
              <Th>Fecha</Th>
              <Th className="text-right">Acciones</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-night-800 bg-night-950/40">
            {filtered.map((lead) => (
              <tr
                key={lead.id}
                className="cursor-pointer transition-colors hover:bg-night-900/70"
                onClick={() => selectLead(lead.id)}
              >
                <td className="px-5 py-4">
                  <p className="font-medium text-white">{lead.name}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <Mail className="h-3 w-3" />
                    {lead.email}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <Phone className="h-3 w-3" />
                    {lead.phone}
                  </p>
                </td>
                <td className="px-5 py-4 text-sm text-slate-400">
                  {lead.company ?? "—"}
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm text-slate-200">{lead.productName}</p>
                  {!lead.emailSent && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-400/80">
                      <MailWarning className="h-3 w-3" />
                      correo no enviado
                    </p>
                  )}
                </td>
                <td className="px-5 py-4" onClick={(e) => e.stopPropagation()}>
                  <StatusSelect
                    value={lead.status}
                    loading={updatingId === lead.id}
                    onChange={(status) => changeStatus(lead.id, status)}
                  />
                </td>
                <td className="px-5 py-4 text-xs text-slate-500">
                  {formatDate(lead.createdAt)}
                </td>
                <td
                  className="px-5 py-4 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <a
                      href={`mailto:${lead.email}`}
                      className="rounded-lg border border-night-700 p-2 text-slate-400 transition-colors hover:border-nova-400/60 hover:text-nova-300"
                      aria-label={`Escribir a ${lead.name}`}
                    >
                      <Mail className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
                      className="rounded-lg border border-night-700 p-2 text-slate-400 transition-colors hover:border-nova-400/60 hover:text-nova-300"
                      aria-label={`Llamar a ${lead.name}`}
                    >
                      <Phone className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteLead(lead.id)}
                      className="rounded-lg border border-night-700 p-2 text-slate-400 transition-colors hover:border-red-500/60 hover:text-red-400"
                      aria-label={`Eliminar a ${lead.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && <EmptyState hasFilters={hasFilters} />}
      </div>

      {/* Tarjetas (móvil) */}
      <div className="mt-5 space-y-3 lg:hidden">
        {filtered.map((lead) => (
          <article
            key={lead.id}
            className="rounded-2xl border border-night-700 bg-night-900 p-5"
            onClick={() => selectLead(lead.id)}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-white">{lead.name}</p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {lead.email}
                </p>
              </div>
              <StatusBadge status={lead.status} />
            </div>

            <p className="mt-3 text-sm text-slate-300">{lead.productName}</p>
            {lead.company && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Building2 className="h-3 w-3" />
                {lead.company}
              </p>
            )}

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-slate-600">
                {formatDate(lead.createdAt)}
              </span>
              <div onClick={(e) => e.stopPropagation()}>
                <StatusSelect
                  value={lead.status}
                  loading={updatingId === lead.id}
                  onChange={(status) => changeStatus(lead.id, status)}
                />
              </div>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-night-700 bg-night-900">
            <EmptyState hasFilters={hasFilters} />
          </div>
        )}
      </div>

      {selectedLead && (
        <LeadDetail lead={selectedLead} onClose={() => selectLead(null)} />
      )}
    </section>
  );
}

/* -------------------------------- piezas -------------------------------- */

function Th({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`px-5 py-3.5 text-xs font-semibold tracking-wide text-slate-500 uppercase ${className}`}
    >
      {children}
    </th>
  );
}

function StatusBadge({ status }: { status: LeadStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

function StatusSelect({
  value,
  loading,
  onChange,
}: {
  value: LeadStatus;
  loading: boolean;
  onChange: (status: LeadStatus) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <select
        value={value}
        disabled={loading}
        onChange={(event) => onChange(event.target.value as LeadStatus)}
        className={`rounded-full border px-3 py-1.5 text-xs font-semibold focus:outline-none ${STATUS_META[value].className}`}
      >
        {STATUSES.map((status) => (
          <option key={status} value={status} className="bg-night-900 text-white">
            {STATUS_META[status].label}
          </option>
        ))}
      </select>
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-nova-400" />}
    </div>
  );
}

function LeadDetail({
  lead,
  onClose,
}: {
  lead: LeadRow;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-60 flex justify-end bg-night-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${lead.name}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="h-full w-full max-w-md overflow-y-auto border-l border-night-700 bg-night-900 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">{lead.name}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Recibido el {formatDate(lead.createdAt, true)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="rounded-lg border border-night-700 p-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6">
          <StatusBadge status={lead.status} />
        </div>

        <dl className="mt-6 space-y-4">
          <Detail label="Correo electrónico" value={lead.email} href={`mailto:${lead.email}`} />
          <Detail
            label="Teléfono"
            value={lead.phone}
            href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}
          />
          <Detail label="Empresa" value={lead.company ?? "No especificada"} />
          <Detail label="Producto de interés" value={lead.productName} />
          <Detail
            label="Correo de agradecimiento"
            value={lead.emailSent ? "Enviado correctamente" : "No enviado"}
          />
          {lead.message && (
            <div>
              <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Mensaje
              </dt>
              <dd className="mt-2 rounded-xl border border-night-700 bg-night-950/60 p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-300">
                {lead.message}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-8 flex gap-3">
          <a
            href={`mailto:${lead.email}?subject=${encodeURIComponent(
              `NovaStar — información sobre ${lead.productName}`,
            )}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-nova-400 px-5 py-3 text-sm font-semibold text-night-950 hover:bg-nova-300"
          >
            <Mail className="h-4 w-4" />
            Responder
          </a>
          <a
            href={`https://wa.me/${lead.phone.replace(/[^\d]/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-night-600 px-5 py-3 text-sm font-semibold text-slate-200 hover:border-nova-400/60 hover:text-nova-300"
          >
            <Phone className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-slate-200">
        {href ? (
          <a href={href} className="hover:text-nova-300">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="px-6 py-16 text-center">
      <p className="text-sm font-medium text-slate-300">
        {hasFilters
          ? "Ningún lead coincide con los filtros"
          : "Todavía no hay leads registrados"}
      </p>
      <p className="mt-1.5 text-sm text-slate-500">
        {hasFilters
          ? "Prueba a limpiar la búsqueda o cambiar los filtros."
          : "Cuando alguien llene el formulario de contacto aparecerá aquí."}
      </p>
    </div>
  );
}

function formatDate(iso: string, withTime = false): string {
  const date = new Date(iso);
  return date.toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}
