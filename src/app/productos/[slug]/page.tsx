import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Cpu } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { ContactModal } from "@/components/site/contact-modal";
import { ProductCtaButtons } from "@/components/site/product-cta-buttons";
import {
  PRODUCTS,
  getCategoryLabel,
  getProductBySlug,
} from "@/data/products";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) return { title: "Producto no encontrado" };

  return {
    title: product.name,
    description: `${product.tagline}. ${product.description}`,
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) notFound();

  const related = PRODUCTS.filter(
    (item) => item.category === product.category && item.slug !== product.slug,
  ).slice(0, 3);

  return (
    <>
      <Navbar />

      <main className="pt-28 pb-20">
        <div className="nova-container">
          <Link
            href="/landing#productos"
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-nova-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al catálogo
          </Link>

          {/* Encabezado */}
          <header className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <span className="rounded-full border border-night-600 bg-night-900 px-3 py-1 text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                {getCategoryLabel(product.category)}
              </span>
              <h1 className="mt-5 text-4xl font-extrabold text-white sm:text-5xl">
                {product.name}
              </h1>
              <p className="mt-3 text-lg text-nova-300">{product.tagline}</p>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-400">
                {product.description}
              </p>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {product.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2.5 rounded-xl border border-night-700 bg-night-850/60 px-4 py-3 text-sm text-slate-200"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-nova-400" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>

            {/* Tarjeta lateral de conversión */}
            <aside className="nova-card h-fit p-7 lg:sticky lg:top-28">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-nova-400/15">
                  <Cpu className="h-5 w-5 text-nova-400" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    ¿Te interesa este equipo?
                  </p>
                  <p className="text-xs text-slate-500">
                    Cotización sin compromiso
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-slate-400">
                Déjanos tus datos y te llevamos la ficha técnica completa, la
                disponibilidad y una propuesta ajustada a tu pantalla.
              </p>

              <ProductCtaButtons slug={product.slug} />

              <div className="mt-6 border-t border-night-700 pt-5">
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Aplicaciones típicas
                </p>
                <ul className="mt-3 space-y-2">
                  {product.applications.map((application) => (
                    <li
                      key={application}
                      className="flex items-start gap-2 text-sm text-slate-400"
                    >
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-nova-400" />
                      {application}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </header>

          {/* Ficha técnica */}
          <section className="mt-20">
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              Especificaciones técnicas
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Datos de referencia del fabricante. Pueden variar según la
              versión de firmware y la configuración del proyecto.
            </p>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              {product.specGroups.map((group) => (
                <div
                  key={group.title}
                  className="overflow-hidden rounded-2xl border border-night-700"
                >
                  <h3 className="border-b border-night-700 bg-night-850 px-5 py-3.5 text-sm font-bold tracking-wide text-nova-300 uppercase">
                    {group.title}
                  </h3>
                  <dl className="divide-y divide-night-800">
                    {group.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="grid grid-cols-1 gap-1 px-5 py-3.5 sm:grid-cols-2 sm:gap-4"
                      >
                        <dt className="text-sm text-slate-500">{spec.label}</dt>
                        <dd className="font-mono text-sm text-slate-200 sm:text-right">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </section>

          {/* Relacionados */}
          {related.length > 0 && (
            <section className="mt-20">
              <h2 className="text-xl font-bold text-white">
                Otros equipos de la misma línea
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/productos/${item.slug}`}
                    className="rounded-2xl border border-night-700 bg-night-850/50 p-5 transition-colors hover:border-nova-400/50"
                  >
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.tagline}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
      <ContactModal />
    </>
  );
}
