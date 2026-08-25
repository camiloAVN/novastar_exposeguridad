import { create } from "zustand";

export type LeadStatus =
  | "NUEVO"
  | "CONTACTADO"
  | "EN_PROCESO"
  | "CERRADO"
  | "DESCARTADO";

export type LeadRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string | null;
  productSlug: string;
  productName: string;
  message: string | null;
  status: LeadStatus;
  notes: string | null;
  emailSent: boolean;
  createdAt: string;
};

type LeadsState = {
  leads: LeadRow[];
  search: string;
  statusFilter: LeadStatus | "TODOS";
  productFilter: string | "TODOS";
  selectedLeadId: string | null;
  updatingId: string | null;

  setLeads: (leads: LeadRow[]) => void;
  setSearch: (search: string) => void;
  setStatusFilter: (status: LeadStatus | "TODOS") => void;
  setProductFilter: (product: string) => void;
  selectLead: (id: string | null) => void;
  setUpdating: (id: string | null) => void;
  updateLead: (id: string, patch: Partial<LeadRow>) => void;
  removeLead: (id: string) => void;
  resetFilters: () => void;
};

/** Estado del panel de leads del dashboard (filtros + datos en cliente). */
export const useLeadsStore = create<LeadsState>((set) => ({
  leads: [],
  search: "",
  statusFilter: "TODOS",
  productFilter: "TODOS",
  selectedLeadId: null,
  updatingId: null,

  setLeads: (leads) => set({ leads }),
  setSearch: (search) => set({ search }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setProductFilter: (productFilter) => set({ productFilter }),
  selectLead: (selectedLeadId) => set({ selectedLeadId }),
  setUpdating: (updatingId) => set({ updatingId }),

  updateLead: (id, patch) =>
    set((state) => ({
      leads: state.leads.map((lead) =>
        lead.id === id ? { ...lead, ...patch } : lead,
      ),
    })),

  removeLead: (id) =>
    set((state) => ({
      leads: state.leads.filter((lead) => lead.id !== id),
      selectedLeadId: state.selectedLeadId === id ? null : state.selectedLeadId,
    })),

  resetFilters: () =>
    set({ search: "", statusFilter: "TODOS", productFilter: "TODOS" }),
}));

/** Filtrado derivado, sin duplicar estado en el store. */
export function selectFilteredLeads(state: LeadsState): LeadRow[] {
  const term = state.search.trim().toLowerCase();

  return state.leads.filter((lead) => {
    if (state.statusFilter !== "TODOS" && lead.status !== state.statusFilter) {
      return false;
    }
    if (
      state.productFilter !== "TODOS" &&
      lead.productSlug !== state.productFilter
    ) {
      return false;
    }
    if (!term) return true;

    return [lead.name, lead.email, lead.phone, lead.company ?? "", lead.productName]
      .join(" ")
      .toLowerCase()
      .includes(term);
  });
}
