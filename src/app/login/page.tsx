import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Acceso administradores",
  description: "Panel privado de NovaStar.",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard/leads");

  return (
    <main className="relative flex min-h-screen items-center justify-center px-5 py-16">
      <div
        className="nova-grid-bg pointer-events-none absolute inset-0 opacity-30"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-1/4 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-nova-500/15 blur-[130px]"
        aria-hidden
      />

      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-nova-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al sitio
        </Link>

        <div className="nova-card p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-nova-400 to-plasma-500">
              <ShieldCheck className="h-5 w-5 text-night-950" />
            </span>
            <div>
              <p className="text-lg font-extrabold tracking-[0.2em] text-white">
                NOVA<span className="text-nova-400">STAR</span>
              </p>
              <p className="text-xs text-slate-500">Panel de administración</p>
            </div>
          </div>

          <h1 className="mt-8 text-2xl font-bold text-white">Iniciar sesión</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Acceso exclusivo para administradores autorizados.
          </p>

          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          ¿Problemas para ingresar? Escribe a soporte@novastar.com
        </p>
      </div>
    </main>
  );
}
