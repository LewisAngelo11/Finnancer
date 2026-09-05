const stats = [
  { value: "98%", label: "tareas repetitivas automatizadas" },
  { value: "4.2h", label: "ahorradas por semana por contador" },
  { value: "99.99%", label: "de disponibilidad garantizada", accent: true },
  { value: "0", label: "errores de cálculo por cierre" },
];

export function Stats() {
  return (
    <section className="relative border-y border-white/10 py-20 sm:py-24">
      <div className="mx-auto w-[min(1120px,calc(100%-2rem))]">
        <div className="grid gap-10 text-center sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p
                className={`font-display text-4xl font-bold tracking-tight sm:text-5xl ${
                  stat.accent ? "text-primary" : "text-white"
                }`}
              >
                {stat.value}
              </p>
              <p className="mx-auto mt-3 max-w-[180px] text-sm leading-snug text-neutral-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}