import type { LeadStatus } from "@/store/leads-store";

/**
 * Nombre visible de cada estado.
 *
 * Vive aparte porque lo necesitan los dos lados: la tabla del dashboard (que
 * además le pone clases de Tailwind) y la exportación a Excel, que corre en
 * el servidor y no puede importar un componente cliente.
 */
export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NUEVO: "Nuevo",
  CONTACTADO: "Contactado",
  EN_PROCESO: "En proceso",
  CERRADO: "Cerrado",
  DESCARTADO: "Descartado",
};

export const LEAD_STATUSES = Object.keys(LEAD_STATUS_LABELS) as LeadStatus[];
