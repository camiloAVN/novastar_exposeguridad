import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  FileText,
  Globe,
  LogIn,
  MessageCircle,
} from "lucide-react";
import { WHATSAPP_URL, WHATSAPP_VISIBLE } from "@/data/contacto";

/**
 * Portal de entrada: una sola pantalla con los accesos directos que pidió el
 * cliente. La landing larga sigue existiendo en `/landing`.
 */
export const metadata: Metadata = {
  title: "NovaStar | Accesos rápidos",
  description:
    "Escríbenos por WhatsApp, solicita información, descarga los catálogos NovaStar y Light Magic Systems o ingresa al panel de administración.",
};

type Acceso = {
  href: string;
  label: string;
  detalle: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Abre en pestaña nueva (enlaces fuera del sitio). */
  externo?: boolean;
  /** Nombre con el que se guarda el archivo al descargarlo. */
  descarga?: string;
};

const ACCESOS: Acceso[] = [
  {
    href: WHATSAPP_URL,
    label: "Escríbenos por WhatsApp",
    detalle: `${WHATSAPP_VISIBLE} · respuesta inmediata`,
    icon: MessageCircle,
    externo: true,
  },
  {
    href: "/contacto",
    label: "Solicitar más información",
    detalle: "Déjanos tus datos y te contactamos",
    icon: FileText,
  },
  {
    href: "/catalogos/catalogo-novastar.pdf",
    label: "Catálogo NovaStar",
    detalle: "Descargar PDF",
    icon: Download,
    descarga: "Catalogo-NovaStar.pdf",
  },
  {
    href: "/catalogos/catalogo-light-magic-systems.pdf",
    label: "Catálogo Light Magic Systems",
    detalle: "Descargar PDF",
    icon: Download,
    descarga: "Catalogo-Light-Magic-Systems.pdf",
  },
  {
    href: "https://www.novastar.tech/index/index.html",
    label: "Página web",
    detalle: "novastar.tech · sitio oficial",
    icon: Globe,
    externo: true,
  },
  {
    href: "/login",
    label: "Login",
    detalle: "Panel de administración de leads",
    icon: LogIn,
  },
];

export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 py-16">
      {/* Capas decorativas: sin pointer-events para no bloquear los toques. */}
      <div
        className="nova-grid-bg pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_10%,var(--color-night-950)_75%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-nova-500/20 blur-[140px]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-48 right-0 h-[28rem] w-[28rem] rounded-full bg-plasma-500/15 blur-[130px]"
        aria-hidden
      />
      <div className="nova-scanline pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative w-full max-w-xl">
        {/* Encabezado */}
        <div className="text-center">
          {/* El PNG original es muy ancho (19664×3661): se fija la altura y
              el ancho se calcula solo para no deformarlo. */}
          <h1>
            <Image
              src="/imgs/Logo_NovaStar_Blanco.png"
              alt="NovaStar"
              width={966}
              height={180}
              priority
              className="mx-auto h-12 w-auto sm:h-14"
            />
          </h1>
          <p className="mt-3 text-sm tracking-[0.3em] text-nova-300/80 uppercase">
            Control y visualización LED
          </p>
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-slate-400">
            Elige por dónde quieres continuar.
          </p>
        </div>

        {/* Accesos */}
        <nav className="mt-10 flex flex-col gap-3.5">
          {ACCESOS.map((acceso) => (
            <BotonAcceso key={acceso.label} {...acceso} />
          ))}
        </nav>

        <p className="mt-10 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} NovaStar · Light Magic Systems
        </p>
      </div>
    </main>
  );
}

function BotonAcceso({
  href,
  label,
  detalle,
  icon: Icon,
  externo,
  descarga,
}: Acceso) {
  const contenido = (
    <>
      <span className="nova-neon-btn__icono">
        <Icon className="h-5 w-5" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-semibold text-white">
          {label}
        </span>
        <span className="block truncate text-xs text-slate-400 transition-colors group-hover:text-nova-300/80">
          {detalle}
        </span>
      </span>

      <ArrowRight className="h-5 w-5 shrink-0 text-nova-400/70 transition-transform group-hover:translate-x-1 group-hover:text-nova-300" />
    </>
  );

  // Descargas y enlaces externos no pasan por el router: van con <a>.
  if (externo || descarga) {
    return (
      <a
        href={href}
        className="nova-neon-btn group"
        {...(descarga ? { download: descarga } : {})}
        {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {contenido}
      </a>
    );
  }

  return (
    <Link href={href} className="nova-neon-btn group">
      {contenido}
    </Link>
  );
}
