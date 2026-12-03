import type { ReactNode } from "react";

/** Marco del dashboard: esquinas redondeadas y contorno oscuro. */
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
      className={`relative isolate bg-white ring-1 ring-black/25 ${radiusClass} ${className}`}
    >
      <div className={`overflow-hidden ${radiusClass}`}>{children}</div>
    </div>
  );
}
