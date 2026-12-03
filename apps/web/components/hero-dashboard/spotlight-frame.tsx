import type { ReactNode } from "react";

const trafficLights = [
  { color: "bg-[#ff5f57]", delay: "delay-75" },
  { color: "bg-[#febc2e]", delay: "delay-100" },
  { color: "bg-[#28c840]", delay: "delay-150" },
];

/** Marco del dashboard. Al pasar el cursor solo se abren los semáforos. */
export function SpotlightFrame({
  children,
  className = "",
  radiusClass = "rounded-2xl",
}: {
  children: ReactNode;
  className?: string;
  radiusClass?: string;
}) {
  return (
    <div
      className={`group/window relative isolate overflow-hidden bg-white ring-1 ring-black/10 ${radiusClass} ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none flex h-0 items-center gap-2 overflow-hidden border-black/10 bg-[#f3f3f4] px-3.5 transition-[height,border-color] duration-300 ease-out group-hover/window:h-8 group-hover/window:border-b motion-reduce:transition-none"
      >
        {trafficLights.map((light) => (
          <span
            key={light.color}
            className={`h-3 w-3 scale-0 rounded-full transition-transform duration-300 ease-out group-hover/window:scale-100 motion-reduce:transition-none ${light.color} ${light.delay}`}
          />
        ))}
      </div>

      {children}
    </div>
  );
}
