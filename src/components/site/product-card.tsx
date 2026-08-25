"use client";

import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import type { Product } from "@/data/products";
import { getCategoryLabel } from "@/data/products";
import { useUIStore } from "@/store/ui-store";

export function ProductCard({ product }: { product: Product }) {
  const openContactModal = useUIStore((state) => state.openContactModal);

  // Primeras especificaciones para dar una idea rápida de la ficha técnica.
  const quickSpecs = product.specGroups[0]?.specs.slice(0, 3) ?? [];

  return (
    <article className="nova-card group relative flex flex-col overflow-hidden p-6 transition-all duration-300 hover:border-nova-400/50 hover:shadow-[0_0_45px_-15px] hover:shadow-nova-400/40">
      <div
        className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-nova-400/70 to-transparent opacity-0 transition-opacity group-hover:opacity-100"
        aria-hidden
      />

      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full border border-night-600 bg-night-900/70 px-3 py-1 text-[11px] font-medium tracking-wide text-slate-400 uppercase">
          {getCategoryLabel(product.category)}
        </span>
        {product.featured && (
          <span className="rounded-full bg-nova-400/15 px-3 py-1 text-[11px] font-semibold text-nova-300">
            Destacado
          </span>
        )}
      </div>

      <h3 className="mt-5 text-xl font-bold text-white">{product.name}</h3>
      <p className="mt-1 text-sm text-nova-300">{product.tagline}</p>

      <p className="mt-4 text-sm leading-relaxed text-slate-400">
        {product.description}
      </p>

      <ul className="mt-5 space-y-2">
        {product.highlights.map((highlight) => (
          <li key={highlight} className="flex items-start gap-2 text-sm text-slate-300">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-nova-400" />
            {highlight}
          </li>
        ))}
      </ul>

      <dl className="mt-6 space-y-1.5 rounded-xl border border-night-700 bg-night-900/50 p-4">
        {quickSpecs.map((spec) => (
          <div key={spec.label} className="flex justify-between gap-4 text-xs">
            <dt className="text-slate-500">{spec.label}</dt>
            <dd className="text-right font-mono text-slate-300">{spec.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex items-center gap-3 pt-1">
        <Link
          href={`/productos/${product.slug}`}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-night-500 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-nova-400/60 hover:text-nova-300"
        >
          Ficha técnica
          <ArrowUpRight className="h-4 w-4" />
        </Link>
        <button
          type="button"
          onClick={() => openContactModal(product.slug)}
          className="flex-1 rounded-full bg-nova-400/90 px-4 py-2.5 text-sm font-semibold text-night-950 transition-colors hover:bg-nova-300"
        >
          Cotizar
        </button>
      </div>
    </article>
  );
}
