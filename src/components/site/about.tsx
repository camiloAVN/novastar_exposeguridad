import { Headset, PackageCheck, Wrench, GraduationCap } from "lucide-react";

const PILLARS = [
  {
    icon: PackageCheck,
    title: "Producto original",
    description:
      "Equipos NovaStar con garantía de fábrica y firmware actualizado antes de la entrega.",
  },
  {
    icon: Wrench,
    title: "Instalación y puesta en marcha",
    description:
      "Configuración de la pantalla, mapeo de gabinetes y calibración en sitio.",
  },
  {
    icon: GraduationCap,
    title: "Capacitación al operador",
    description:
      "Entrenamos a tu equipo en NovaLCT, VNNOX y en la operación diaria del sistema.",
  },
  {
    icon: Headset,
    title: "Soporte posventa",
    description:
      "Acompañamiento técnico, repuestos y diagnóstico remoto cuando algo no funciona.",
  },
];

export function About() {
  return (
    <section id="nosotros" className="relative py-24">
      <div className="nova-container grid items-center gap-14 lg:grid-cols-2">
        <div>
          <span className="text-xs font-semibold tracking-[0.25em] text-nova-400 uppercase">
            Nosotros
          </span>
          <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
            Tecnología LED con{" "}
            <span className="nova-gradient-text">respaldo real</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-400">
            Integramos, instalamos y damos soporte a sistemas de control LED
            para proyectos audiovisuales, salas de control y publicidad digital.
            Nuestro equipo técnico acompaña el proyecto desde el
            dimensionamiento hasta la operación diaria.
          </p>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Trabajamos con la línea completa de NovaStar, así que la
            recomendación no depende del inventario: depende de lo que tu
            proyecto necesita.
          </p>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-night-700 pt-8">
            <div>
              <dt className="text-2xl font-extrabold text-white">+120</dt>
              <dd className="mt-1 text-xs text-slate-500">
                proyectos instalados
              </dd>
            </div>
            <div>
              <dt className="text-2xl font-extrabold text-white">8</dt>
              <dd className="mt-1 text-xs text-slate-500">
                líneas de producto
              </dd>
            </div>
            <div>
              <dt className="text-2xl font-extrabold text-white">48 h</dt>
              <dd className="mt-1 text-xs text-slate-500">
                tiempo de respuesta
              </dd>
            </div>
          </dl>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {PILLARS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="nova-card p-6 transition-colors hover:border-nova-400/40"
            >
              <Icon className="h-6 w-6 text-nova-400" />
              <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
