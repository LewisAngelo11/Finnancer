const leaves = [
  {
    className: "hero-leaf-a",
    d: "M40 6c1 12 14 20 24 30 11 11 12 26-1 34 9 9 6 24-14 36-22-12-26-28-16-38-13-6-16-22-4-32C38 26 39 16 40 6z",
  },
  {
    className: "hero-leaf-b",
    d: "M30 8c16 1 34 14 40 34 5 16-2 32-16 44-6-14-8-26-18-36-11-11-22-16-28-26 5-8 12-14 22-16z",
  },
  {
    className: "hero-leaf-c",
    d: "M40 4c8 16 16 30 16 50 0 18-6 34-16 50-10-16-16-32-16-50 0-20 8-34 16-50z",
  },
  {
    className: "hero-leaf-d",
    d: "M40 6c1 12 14 20 24 30 11 11 12 26-1 34 9 9 6 24-14 36-22-12-26-28-16-38-13-6-16-22-4-32C38 26 39 16 40 6z",
  },
  {
    className: "hero-leaf-e",
    d: "M40 4c8 16 16 30 16 50 0 18-6 34-16 50-10-16-16-32-16-50 0-20 8-34 16-50z",
  },
  {
    className: "hero-leaf-f",
    d: "M40 6c1 12 14 20 24 30 11 11 12 26-1 34 9 9 6 24-14 36-22-12-26-28-16-38-13-6-16-22-4-32C38 26 39 16 40 6z",
  },
  {
    className: "hero-leaf-g",
    d: "M30 8c16 1 34 14 40 34 5 16-2 32-16 44-6-14-8-26-18-36-11-11-22-16-28-26 5-8 12-14 22-16z",
  },
  {
    className: "hero-leaf-h",
    d: "M40 4c8 16 16 30 16 50 0 18-6 34-16 50-10-16-16-32-16-50 0-20 8-34 16-50z",
  },
];

/** Siluetas negras que cruzan el hero por detrás del contenido. */
export function HeroLeaves() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {leaves.map((leaf) => (
        <div key={leaf.className} className={`hero-leaf ${leaf.className}`}>
          <svg viewBox="0 0 80 110" fill="#000">
            <path d={leaf.d} />
          </svg>
        </div>
      ))}
    </div>
  );
}
