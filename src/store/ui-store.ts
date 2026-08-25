import { create } from "zustand";
import type { ProductCategory } from "@/data/products";

type UIState = {
  /** Menú hamburguesa en móvil */
  mobileNavOpen: boolean;
  /** Modal de contacto que se abre desde cualquier botón "Cotizar" */
  contactModalOpen: boolean;
  /** Producto preseleccionado al abrir el modal / la página de contacto */
  selectedProductSlug: string | null;
  /** Filtro activo del catálogo de la landing */
  catalogCategory: ProductCategory | "todas";

  toggleMobileNav: () => void;
  closeMobileNav: () => void;
  openContactModal: (productSlug?: string) => void;
  closeContactModal: () => void;
  setSelectedProduct: (slug: string | null) => void;
  setCatalogCategory: (category: ProductCategory | "todas") => void;
};

export const useUIStore = create<UIState>((set) => ({
  mobileNavOpen: false,
  contactModalOpen: false,
  selectedProductSlug: null,
  catalogCategory: "todas",

  toggleMobileNav: () =>
    set((state) => ({ mobileNavOpen: !state.mobileNavOpen })),
  closeMobileNav: () => set({ mobileNavOpen: false }),

  openContactModal: (productSlug) =>
    set({
      contactModalOpen: true,
      mobileNavOpen: false,
      selectedProductSlug: productSlug ?? null,
    }),
  closeContactModal: () => set({ contactModalOpen: false }),

  setSelectedProduct: (slug) => set({ selectedProductSlug: slug }),
  setCatalogCategory: (category) => set({ catalogCategory: category }),
}));
