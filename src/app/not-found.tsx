import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <div
        className="nova-grid-bg pointer-events-none absolute inset-0 opacity-25"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-nova-500/15 blur-[120px]"
        aria-hidden
      />

      <div className="relative">
        <p className="font-mono text-sm tracking-[0.3em] text-nova-400">
          ERROR 404
        </p>
        <h1 className="mt-4 text-4xl font-extrabold text-white sm:text-5xl">
          Esta página no existe
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base text-slate-400">
          El enlace que seguiste no corresponde a ningún producto ni sección
          del sitio.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="rounded-full bg-nova-400 px-7 py-3 text-sm font-semibold text-night-950 transition-colors hover:bg-nova-300"
          >
            Ir al inicio
          </Link>
          <Link
            href="/landing#productos"
            className="rounded-full border border-night-500 px-7 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-nova-400/60 hover:text-nova-300"
          >
            Ver el catálogo
          </Link>
        </div>
      </div>
    </main>
  );
}
