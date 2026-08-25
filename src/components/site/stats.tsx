const STATS = [
  { value: "9M", label: "píxeles por controlador", detail: "Serie MX Pro" },
  { value: "7.680 Hz", label: "frecuencia de refresco", detail: "sin flicker en cámara" },
  { value: "1 ms", label: "latencia mínima", detail: "modo ultra baja latencia" },
  { value: "24/7", label: "monitoreo en la nube", detail: "NovaiCare + VNNOX" },
];

export function Stats() {
  return (
    <section className="relative border-y border-night-700/70 bg-night-900/40">
      <div className="nova-container grid grid-cols-2 gap-px py-2 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="px-4 py-8 text-center">
            <p className="text-3xl font-extrabold text-white sm:text-4xl">
              {stat.value}
            </p>
            <p className="mt-1.5 text-sm font-medium text-nova-300">
              {stat.label}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{stat.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
