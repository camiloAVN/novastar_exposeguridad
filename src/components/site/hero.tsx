"use client";

import Link from "next/link";
import { ArrowRight, Cpu, MonitorPlay, ShieldCheck } from "lucide-react";
import { useUIStore } from "@/store/ui-store";

const BADGES = [
  { icon: MonitorPlay, label: "Hasta 9M de píxeles por controlador" },
  { icon: Cpu, label: "Procesamiento 10 bits / HDR10" },
  { icon: ShieldCheck, label: "Soporte e instalación certificada" },
];

export function Hero() {
  const openContactModal = useUIStore((state) => state.openContactModal);

  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      {/* Fondo (decorativo: nunca debe recibir toques ni clics) */}
      <div
        className="nova-grid-bg pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-nova-500/18 blur-[130px]"
        aria-hidden
      />
      <div
        className="animate-pulse-slow pointer-events-none absolute -right-24 top-40 h-80 w-80 rounded-full bg-plasma-500/20 blur-[110px]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night-950 to-transparent"
        aria-hidden
      />

      <div className="nova-container relative">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-nova-400/30 bg-nova-400/10 px-4 py-1.5 text-xs font-semibold tracking-widest text-nova-300 uppercase">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-nova-400" />
            Tecnología LED profesional
          </span>

          <h1 className="mt-7 text-4xl leading-[1.1] font-extrabold text-white sm:text-6xl">
            Control total de tu{" "}
            <span className="nova-gradient-text">pantalla LED</span>, desde el
            píxel hasta la nube
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            Controladores todo en uno, procesadores de video, tarjetas
            receptoras y plataformas de gestión remota. Todo el ecosistema
            NovaStar con respaldo técnico local, instalación y capacitación.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => openContactModal()}
              className="group flex w-full items-center justify-center gap-2 rounded-full bg-nova-400 px-7 py-3.5 text-base font-semibold text-night-950 transition-all hover:bg-nova-300 sm:w-auto"
            >
              Solicitar información
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <Link
              href="#productos"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-night-500 px-7 py-3.5 text-base font-semibold text-slate-200 transition-colors hover:border-nova-400/60 hover:text-nova-300 sm:w-auto"
            >
              Ver catálogo técnico
            </Link>
          </div>

          <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            {BADGES.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 text-sm text-slate-400"
              >
                <Icon className="h-4 w-4 text-nova-400" />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
