"use client";

import { CATEGORIES, PRODUCTS } from "@/data/products";
import { useUIStore } from "@/store/ui-store";
import { ProductCard } from "./product-card";

export function ProductCatalog() {
  const category = useUIStore((state) => state.catalogCategory);
  const setCategory = useUIStore((state) => state.setCatalogCategory);

  const products =
    category === "todas"
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === category);

  const activeCategory = CATEGORIES.find((item) => item.id === category);

  return (
    <section id="productos" className="relative py-24">
      <div className="nova-container">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold tracking-[0.25em] text-nova-400 uppercase">
            Catálogo
          </span>
          <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
            Todos nuestros productos y sus{" "}
            <span className="nova-gradient-text">detalles técnicos</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Cada equipo incluye su ficha completa: capacidad de carga, entradas
            de video, procesamiento, consumo y aplicaciones recomendadas.
            Filtra por línea de producto para encontrar el que necesitas.
          </p>
        </div>

        {/* Filtros */}
        <div className="mt-10 flex flex-wrap gap-2.5">
          <FilterChip
            active={category === "todas"}
            onClick={() => setCategory("todas")}
          >
            Todos ({PRODUCTS.length})
          </FilterChip>
          {CATEGORIES.map((item) => {
            const count = PRODUCTS.filter((p) => p.category === item.id).length;
            return (
              <FilterChip
                key={item.id}
                active={category === item.id}
                onClick={() => setCategory(item.id)}
              >
                {item.label} ({count})
              </FilterChip>
            );
          })}
        </div>

        {activeCategory && (
          <p className="mt-5 text-sm text-slate-400">
            {activeCategory.description}
          </p>
        )}

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
        active
          ? "border-nova-400 bg-nova-400/15 text-nova-100"
          : "border-night-600 text-slate-400 hover:border-night-500 hover:text-slate-200"
      }`}
    >
      {children}
    </button>
  );
}
