import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type LeadFormValues = {
  name: string;
  email: string;
  phone: string;
  company: string;
  productSlug: string;
  message: string;
};

export type SubmitStatus = "idle" | "submitting" | "success" | "error";

type LeadFormState = {
  values: LeadFormValues;
  errors: Record<string, string>;
  status: SubmitStatus;
  /** Mensaje general devuelto por el servidor (éxito o error) */
  feedback: string | null;
  /** true si el correo de agradecimiento salió efectivamente */
  emailDelivered: boolean;

  setField: <K extends keyof LeadFormValues>(
    field: K,
    value: LeadFormValues[K],
  ) => void;
  setErrors: (errors: Record<string, string>) => void;
  setStatus: (status: SubmitStatus) => void;
  setFeedback: (feedback: string | null) => void;
  setEmailDelivered: (delivered: boolean) => void;
  reset: () => void;
  resetAfterSuccess: () => void;
};

const emptyValues: LeadFormValues = {
  name: "",
  email: "",
  phone: "",
  company: "",
  productSlug: "",
  message: "",
};

/**
 * Estado del formulario de contacto.
 *
 * Se persiste en sessionStorage para que el visitante no pierda lo escrito
 * si navega a la ficha de un producto y vuelve al formulario.
 */
export const useLeadFormStore = create<LeadFormState>()(
  persist(
    (set) => ({
      values: emptyValues,
      errors: {},
      status: "idle",
      feedback: null,
      emailDelivered: false,

      setField: (field, value) =>
        set((state) => ({
          values: { ...state.values, [field]: value },
          // al escribir se limpia el error de ese campo
          errors: { ...state.errors, [field]: "" },
        })),

      setErrors: (errors) => set({ errors }),
      setStatus: (status) => set({ status }),
      setFeedback: (feedback) => set({ feedback }),
      setEmailDelivered: (emailDelivered) => set({ emailDelivered }),

      reset: () =>
        set({
          values: emptyValues,
          errors: {},
          status: "idle",
          feedback: null,
          emailDelivered: false,
        }),

      resetAfterSuccess: () =>
        set((state) => ({
          values: { ...emptyValues, productSlug: state.values.productSlug },
          errors: {},
        })),
    }),
    {
      name: "novastar-lead-form",
      storage: createJSONStorage(() => sessionStorage),
      // No persistimos estados transitorios de envío.
      partialize: (state) => ({ values: state.values }) as LeadFormState,
    },
  ),
);
