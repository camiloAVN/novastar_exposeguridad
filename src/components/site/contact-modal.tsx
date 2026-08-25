"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useUIStore } from "@/store/ui-store";
import { ContactForm } from "./contact-form";

/** Modal global de contacto, disparado desde cualquier botón "Cotizar". */
export function ContactModal() {
  const open = useUIStore((state) => state.contactModalOpen);
  const close = useUIStore((state) => state.closeContactModal);
  const selectedProductSlug = useUIStore((state) => state.selectedProductSlug);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-100 flex items-start justify-center overflow-y-auto bg-night-950/85 p-4 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Formulario de contacto"
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="relative my-8 w-full max-w-2xl">
        <button
          type="button"
          onClick={close}
          aria-label="Cerrar"
          className="absolute -top-2 right-0 z-10 rounded-full border border-night-600 bg-night-900 p-2 text-slate-400 transition-colors hover:text-white sm:-right-2"
        >
          <X className="h-4 w-4" />
        </button>

        <ContactForm
          defaultProductSlug={selectedProductSlug ?? undefined}
        />
      </div>
    </div>
  );
}
