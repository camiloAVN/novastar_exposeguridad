import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CtaSection() {
  return (
    <section className="relative overflow-hidden py-24">
      <div className="nova-container">
        <div className="relative overflow-hidden rounded-3xl border border-night-600 bg-gradient-to-br from-night-800 via-night-850 to-night-900 px-8 py-14 text-center sm:px-14">
          <div
            className="nova-grid-bg pointer-events-none absolute inset-0 opacity-30"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-nova-400/20 blur-[100px]"
            aria-hidden
          />

          <div className="relative">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              ¿Listo para dimensionar tu proyecto?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
              Déjanos tus datos y el producto que te interesa. Recibirás un
              correo de confirmación al instante y la propuesta técnica en las
              siguientes horas hábiles.
            </p>
            <Link
              href="/contacto"
              className="group mt-9 inline-flex items-center gap-2 rounded-full bg-nova-400 px-8 py-3.5 text-base font-semibold text-night-950 transition-colors hover:bg-nova-300"
            >
              Ir al formulario de contacto
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
