"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, LogIn, ExternalLink } from "lucide-react";
import { useUIStore } from "@/store/ui-store";

const LINKS = [
  { href: "/landing#productos", label: "Productos" },
  { href: "/landing#soluciones", label: "Soluciones" },
  { href: "/landing#nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
];

// Sitio corporativo de NovaStar (fuera de esta landing).
const SITIO_OFICIAL = "https://www.novastar.tech/index/index.html";

export function Navbar() {
  const mobileNavOpen = useUIStore((state) => state.mobileNavOpen);
  const toggleMobileNav = useUIStore((state) => state.toggleMobileNav);
  const closeMobileNav = useUIStore((state) => state.closeMobileNav);
  const openContactModal = useUIStore((state) => state.openContactModal);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Si el dispositivo pasa a ancho de escritorio (o se rota), el panel móvil
  // debe cerrarse: si no, el estado queda abierto e invisible.
  // El ancho debe coincidir con el breakpoint `lg` que usa la barra completa.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = (event: MediaQueryListEvent | MediaQueryList) => {
      if (event.matches) closeMobileNav();
    };
    onChange(media);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [closeMobileNav]);

  // Bloquea el scroll del fondo mientras el menú está abierto.
  useEffect(() => {
    if (!mobileNavOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileNavOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-night-600/70 bg-night-950/85 backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <nav className="nova-container flex h-18 items-center justify-between gap-4 py-4">
        <Link
          href="/"
          onClick={closeMobileNav}
          className="flex shrink-0 items-center"
          aria-label="NovaStar, inicio"
        >
          {/* El PNG original es muy ancho (19664×3661): se fija la altura y el
              ancho se calcula solo para no deformarlo. */}
          <Image
            src="/imgs/Logo_NovaStar_Blanco.png"
            alt="NovaStar"
            width={966}
            height={180}
            priority
            className="h-7 w-auto sm:h-8"
          />
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-sm font-medium text-slate-300 transition-colors hover:text-nova-300"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={SITIO_OFICIAL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-full border border-night-600 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-nova-400/60 hover:text-nova-300"
          >
            <ExternalLink className="h-4 w-4" />
            Página web
          </a>
          <Link
            href="/login"
            className="flex items-center gap-1.5 rounded-full border border-night-600 px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-nova-400/60 hover:text-nova-300"
          >
            <LogIn className="h-4 w-4" />
            Ingresar
          </Link>
          <button
            type="button"
            onClick={() => openContactModal()}
            className="rounded-full bg-nova-400 px-5 py-2 text-sm font-semibold text-night-950 transition-transform hover:scale-[1.03] hover:bg-nova-300"
          >
            Solicitar información
          </button>
        </div>

        <button
          type="button"
          onClick={toggleMobileNav}
          // 44×44 es el mínimo recomendado para un objetivo táctil; con el
          // padding anterior (38px) era fácil fallar el toque en el borde.
          className="-mr-1 flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-night-600 text-slate-200 lg:hidden"
          aria-label={mobileNavOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={mobileNavOpen}
          aria-controls="menu-movil"
        >
          {mobileNavOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </nav>

      {mobileNavOpen && (
        <div
          id="menu-movil"
          // En pantallas bajas (móvil en horizontal) el panel no cabía y no
          // había forma de alcanzar los últimos enlaces: ahora se desplaza.
          className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-night-600 bg-night-950/97 backdrop-blur-xl lg:hidden"
        >
          <ul className="nova-container flex flex-col gap-1 py-4">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMobileNav}
                  className="block rounded-lg px-3 py-3 text-base text-slate-200 hover:bg-night-800 hover:text-nova-300"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={SITIO_OFICIAL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMobileNav}
                className="flex items-center gap-2 rounded-lg px-3 py-3 text-base text-slate-200 hover:bg-night-800 hover:text-nova-300"
              >
                <ExternalLink className="h-4 w-4" />
                Página web
              </a>
            </li>
            <li>
              <Link
                href="/login"
                onClick={closeMobileNav}
                className="block rounded-lg px-3 py-3 text-base text-slate-200 hover:bg-night-800 hover:text-nova-300"
              >
                Ingresar (administradores)
              </Link>
            </li>
            <li className="pt-2">
              <button
                type="button"
                onClick={() => openContactModal()}
                className="w-full rounded-full bg-nova-400 px-5 py-3 text-sm font-semibold text-night-950"
              >
                Solicitar información
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
