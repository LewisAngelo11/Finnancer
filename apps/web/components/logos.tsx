const companies = ["Nordev", "Pilgrim", "Kitea", "Batch", "Zentin", "Verto", "Neoma", "Atrivio"];

function LogoRow() {
  return (
    <div className="flex shrink-0 items-center gap-16 pr-16">
      {companies.map((name) => (
        <span
          key={name}
          className="flex items-center gap-2 text-lg font-semibold tracking-tight text-neutral-600"
        >
          <span className="grid h-6 w-6 place-items-center rounded-md bg-white/5 text-xs text-neutral-400">
            {name.charAt(0)}
          </span>
          {name}
        </span>
      ))}
    </div>
  );
}

export function Logos() {
  return (
    <section className="relative border-y border-white/5 py-16 sm:py-20">
      <div className="mx-auto w-[min(1120px,calc(100%-2rem))]">
        <p className="mb-8 text-center text-sm font-medium uppercase tracking-widest text-neutral-500">
          Equipos financieros en empresas como
        </p>
        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="animate-marquee flex w-max">
            <LogoRow />
            <LogoRow />
          </div>
        </div>
      </div>
    </section>
  );
}