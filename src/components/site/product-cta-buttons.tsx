"use client";

import Link from "next/link";
import { useUIStore } from "@/store/ui-store";

/** Botones de conversión de la ficha de producto. */
export function ProductCtaButtons({ slug }: { slug: string }) {
  const openContactModal = useUIStore((state) => state.openContactModal);
  const setSelectedProduct = useUIStore((state) => state.setSelectedProduct);

  return (
    <div className="mt-6 space-y-2.5">
      <button
        type="button"
        onClick={() => openContactModal(slug)}
        className="w-full rounded-full bg-nova-400 px-6 py-3 text-sm font-semibold text-night-950 transition-colors hover:bg-nova-300"
      >
        Solicitar información
      </button>
      <Link
        href={`/contacto?producto=${slug}`}
        onClick={() => setSelectedProduct(slug)}
        className="block w-full rounded-full border border-night-500 px-6 py-3 text-center text-sm font-semibold text-slate-200 transition-colors hover:border-nova-400/60 hover:text-nova-300"
      >
        Abrir formulario completo
      </Link>
    </div>
  );
}
