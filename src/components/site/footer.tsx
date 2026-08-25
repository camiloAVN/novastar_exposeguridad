import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/products";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-night-700 bg-night-950">
      <div className="nova-container grid gap-10 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-nova-400 to-plasma-500">
              <span className="h-3.5 w-3.5 rounded-sm bg-night-950" />
            </span>
            <span className="text-lg font-extrabold tracking-[0.22em] text-white">
              NOVA<span className="text-nova-400">STAR</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-500">
            Soluciones de control y visualización LED para proyectos
            profesionales.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Productos</h3>
          <ul className="mt-4 space-y-2.5">
            {PRODUCTS.slice(0, 6).map((product) => (
              <li key={product.slug}>
                <Link
                  href={`/productos/${product.slug}`}
                  className="text-sm text-slate-500 transition-colors hover:text-nova-300"
                >
                  {product.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Líneas</h3>
          <ul className="mt-4 space-y-2.5">
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link
                  href="/landing#productos"
                  className="text-sm text-slate-500 transition-colors hover:text-nova-300"
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Contacto</h3>
          <ul className="mt-4 space-y-3">
            <li className="flex items-start gap-2.5 text-sm text-slate-500">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-nova-400" />
              comercial@novastar.com
            </li>
            <li className="flex items-start gap-2.5 text-sm text-slate-500">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-nova-400" />
              +57 (601) 000 0000
            </li>
            <li className="flex items-start gap-2.5 text-sm text-slate-500">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-nova-400" />
              Bogotá, Colombia
            </li>
          </ul>
          <Link
            href="/contacto"
            className="mt-5 inline-block rounded-full border border-night-600 px-5 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-nova-400/60 hover:text-nova-300"
          >
            Escríbenos
          </Link>
        </div>
      </div>

      <div className="border-t border-night-800">
        <div className="nova-container flex flex-col items-center justify-between gap-3 py-6 sm:flex-row">
          <p className="text-xs text-slate-600">
            © {year} NovaStar. Todos los derechos reservados.
          </p>
          <Link
            href="/login"
            className="text-xs text-slate-600 transition-colors hover:text-nova-300"
          >
            Acceso administradores
          </Link>
        </div>
      </div>
    </footer>
  );
}
