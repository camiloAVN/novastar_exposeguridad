import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  MessagesSquare,
  Phone,
} from "lucide-react";
import { ContactForm } from "@/components/site/contact-form";
import { getProductBySlug } from "@/data/products";
import {
  CIUDAD,
  CORREO_COMERCIAL,
  CORREO_SOPORTE,
  HORARIO,
  TELEFONO_TEL,
  TELEFONO_VISIBLE,
  WHATSAPP_URL,
  WHATSAPP_VISIBLE,
} from "@/data/contacto";

export const metadata: Metadata = {
  title: "Solicitar información",
  description:
    "Déjanos tus datos y el producto que te interesa. Te enviamos la ficha técnica y una propuesta a la medida.",
};

type PageProps = {
  searchParams: Promise<{ producto?: string }>;
};

/**
 * Página del formulario.
 *
 * Sin Navbar ni Footer a propósito: desde aquí solo se vuelve al portal de
 * inicio, no a la landing antigua. El formulario va primero (es a lo que la
 * gente entra) y los datos de contacto quedan debajo.
 */
export default async function ContactoPage({ searchParams }: PageProps) {
  const { producto } = await searchParams;
  const preselected = producto ? getProductBySlug(producto) : undefined;

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <div
        className="nova-grid-bg pointer-events-none absolute inset-0 opacity-25"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-nova-500/15 blur-[120px]"
        aria-hidden
      />

      {/* Barra mínima: solo marca y regreso al portal */}
      <header className="relative">
        <div className="nova-container flex h-16 items-center justify-between">
          <Link
            href="/"
            className="-ml-2 flex h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-slate-300 transition-colors hover:text-nova-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Inicio
          </Link>
          <span className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-nova-400 to-plasma-500">
              <span className="h-3 w-3 rounded-sm bg-night-950" />
            </span>
            <span className="text-base font-extrabold tracking-[0.2em] text-white">
              NOVA<span className="text-nova-400">STAR</span>
            </span>
          </span>
        </div>
      </header>

      <main className="relative pb-16">
        <div className="nova-container">
          <div className="mx-auto max-w-xl">
            {/* Encabezado corto: en móvil el formulario debe verse casi de una */}
            <div className="pt-4 pb-6 text-center sm:pt-8">
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                Solicita tu{" "}
                <span className="nova-gradient-text">información</span>
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Completa el formulario y recibirás un correo de confirmación de
                inmediato.
              </p>
            </div>

            {preselected && (
              <div className="mb-4 rounded-2xl border border-nova-400/40 bg-nova-400/10 p-4">
                <p className="text-xs font-semibold tracking-wide text-nova-300 uppercase">
                  Producto seleccionado
                </p>
                <p className="mt-1 text-base font-bold text-white">
                  {preselected.name}
                </p>
                <p className="mt-0.5 text-sm text-slate-400">
                  {preselected.tagline}
                </p>
              </div>
            )}

            {/* El formulario: lo primero que se ve */}
            <ContactForm defaultProductSlug={preselected?.slug} />

            {/* Datos de contacto, debajo */}
            <section className="mt-12">
              <h2 className="text-center text-xs font-semibold tracking-[0.25em] text-slate-500 uppercase">
                O contáctanos directamente
              </h2>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="nova-neon-btn group mt-5"
              >
                <span className="nova-neon-btn__icono">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-white">
                    Escríbenos por WhatsApp
                  </span>
                  <span className="block truncate text-xs text-slate-400">
                    {WHATSAPP_VISIBLE} · respuesta inmediata
                  </span>
                </span>
              </a>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <InfoCard
                  icon={Mail}
                  title="Correo"
                  lines={[
                    {
                      text: CORREO_COMERCIAL,
                      href: `mailto:${CORREO_COMERCIAL}`,
                    },
                    { text: CORREO_SOPORTE, href: `mailto:${CORREO_SOPORTE}` },
                  ]}
                />
                <InfoCard
                  icon={Phone}
                  title="Teléfono"
                  lines={[
                    { text: TELEFONO_VISIBLE, href: `tel:${TELEFONO_TEL}` },
                  ]}
                />
                <InfoCard
                  icon={MapPin}
                  title="Oficina"
                  lines={[{ text: CIUDAD }, { text: "Visitas con cita previa" }]}
                />
                <InfoCard
                  icon={Clock}
                  title="Horario de atención"
                  lines={HORARIO.map((text) => ({ text }))}
                />
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-night-700 bg-night-850/50 p-4">
                <MessagesSquare className="mt-0.5 h-5 w-5 shrink-0 text-nova-400" />
                <p className="text-sm leading-relaxed text-slate-400">
                  Si ya tienes el plano de la pantalla o el modelo de los
                  gabinetes, menciónalo en el mensaje: la cotización sale mucho
                  más rápida y precisa.
                </p>
              </div>
            </section>

            <p className="mt-10 text-center text-xs text-slate-600">
              © {new Date().getFullYear()} NovaStar · Light Magic Systems
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

type InfoLine = { text: string; href?: string };

function InfoCard({
  icon: Icon,
  title,
  lines,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  lines: InfoLine[];
}) {
  return (
    <div className="flex items-start gap-3.5 rounded-2xl border border-night-700 bg-night-850/50 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-night-900">
        <Icon className="h-5 w-5 text-nova-400" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white">{title}</p>
        {lines.map((line) =>
          line.href ? (
            // Con padding vertical para que el toque sea cómodo en móvil.
            <a
              key={line.text}
              href={line.href}
              className="mt-0.5 block truncate py-1 text-sm text-slate-400 transition-colors hover:text-nova-300"
            >
              {line.text}
            </a>
          ) : (
            <p key={line.text} className="mt-0.5 text-sm text-slate-400">
              {line.text}
            </p>
          ),
        )}
      </div>
    </div>
  );
}
