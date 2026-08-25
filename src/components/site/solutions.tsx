import {
  Building2,
  Radio,
  ShoppingBag,
  Siren,
  Trophy,
  Presentation,
} from "lucide-react";

const SOLUTIONS = [
  {
    icon: Siren,
    title: "Salas de control y seguridad",
    description:
      "Videowalls operando 24/7 con redundancia de señal, monitoreo remoto y baja latencia para toma de decisiones.",
    products: "K16 Pro · H9 Series · VX1000 Pro",
  },
  {
    icon: Radio,
    title: "Broadcast y producción virtual",
    description:
      "Sincronía con cámara, anti-flicker y HDR para estudios de TV y sets XR donde el LED entra en cuadro.",
    products: "MX40 Pro · A10s Pro",
  },
  {
    icon: ShoppingBag,
    title: "Retail y publicidad exterior",
    description:
      "Contenido programado por horarios, ajuste automático de brillo y gestión remota de toda la red.",
    products: "Taurus TB60 · VNNOX",
  },
  {
    icon: Building2,
    title: "Corporativo y salas de juntas",
    description:
      "Instalaciones limpias, encendido programado y operación sencilla para equipos no técnicos.",
    products: "VX600 Pro · VNNOX",
  },
  {
    icon: Trophy,
    title: "Estadios y grandes eventos",
    description:
      "Cobertura de millones de píxeles con respaldo caliente y conmutación sin cortes en vivo.",
    products: "MX40 Pro · H9 Series",
  },
  {
    icon: Presentation,
    title: "Auditorios y educación",
    description:
      "Escalado de múltiples fuentes, PIP y presets de escena para conferencias y clases híbridas.",
    products: "VX1000 Pro · K16 Pro",
  },
];

export function Solutions() {
  return (
    <section
      id="soluciones"
      className="relative border-y border-night-700/70 bg-night-900/30 py-24"
    >
      <div className="nova-container">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold tracking-[0.25em] text-nova-400 uppercase">
            Soluciones
          </span>
          <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
            Un equipo distinto para cada tipo de proyecto
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            No vendemos catálogo: armamos la configuración correcta según el
            tamaño de la pantalla, el pixel pitch y el uso real que le vas a dar.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.map(({ icon: Icon, title, description, products }) => (
            <div
              key={title}
              className="group rounded-2xl border border-night-700 bg-night-850/60 p-6 transition-colors hover:border-nova-400/40"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-night-600 bg-night-900 transition-colors group-hover:border-nova-400/50">
                <Icon className="h-5 w-5 text-nova-400" />
              </span>
              <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                {description}
              </p>
              <p className="mt-4 font-mono text-xs text-nova-300/80">
                {products}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
