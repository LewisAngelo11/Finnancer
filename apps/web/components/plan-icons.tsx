import type { SVGProps } from "react";

type PlanIconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
  strokeWidth?: number | string;
};

function baseProps({
  size = 24,
  strokeWidth = 1.5,
  className,
  ...rest
}: PlanIconProps) {
  return {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true as const,
    ...rest,
  };
}

/** Planta recién plantada: montículo + tallo corto + una hoja. */
export function PlanPersonalIcon(props: PlanIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.5 20c1.4-2.4 3.8-3.6 7.5-3.6S18.1 17.6 19.5 20" />
      <path d="M12 16.4V11" />
      <path d="M12 13c2-2.8 5.2-3.6 6.8-2.8-.4 2.6-2.8 4.8-6.8 5" />
      <path d="M12 13.6c1.4-1 3-1.5 4.4-1.6" />
    </svg>
  );
}

/** Misma planta ya más crecida: tallo más alto + tres hojas. */
export function PlanEmprendedorIcon(props: PlanIconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.5 20c1.4-2.4 3.8-3.6 7.5-3.6S18.1 17.6 19.5 20" />
      <path d="M12 16.4V6.5" />
      <path d="M12 14.2c-2.1-2.4-5.2-3-6.8-2 .4 2.4 2.9 4.4 6.8 4.4" />
      <path d="M12 11c2-2.6 5.2-3.4 6.8-2.5-.3 2.5-2.8 4.6-6.8 4.7" />
      <path d="M12 8c-1.7-2-4.2-2.5-5.5-1.6.3 1.9 2.2 3.4 5.5 3.4" />
    </svg>
  );
}

/** Árbol establecido / pino: tronco + ramas + mini agujas. */
export function PlanProfesionalIcon(props: PlanIconProps) {
  return (
    <svg {...baseProps(props)}>
      {/* Tronco */}
      <path d="M12 3.2v18" />
      {/* Ramas superiores (más cortas) */}
      <path d="M12 5.4 8.6 7.6" />
      <path d="M12 5.4 15.4 7.6" />
      {/* Mini líneas rama superior */}
      <path d="M10.8 6.2 9.8 5.4M9.6 7 8.6 6.2" />
      <path d="M13.2 6.2 14.2 5.4M14.4 7 15.4 6.2" />
      {/* Ramas medias */}
      <path d="M12 9.2 7.2 12" />
      <path d="M12 9.2 16.8 12" />
      {/* Mini líneas rama media */}
      <path d="M10.4 10.2 9.2 9.2M9.2 11 8 10M8 11.6 6.8 10.6" />
      <path d="M13.6 10.2 14.8 9.2M14.8 11 16 10M16 11.6 17.2 10.6" />
      {/* Ramas bajas (más largas) */}
      <path d="M12 13.4 5.6 17.2" />
      <path d="M12 13.4 18.4 17.2" />
      {/* Mini líneas rama baja */}
      <path d="M10.2 14.5 9 13.4M8.8 15.4 7.6 14.3M7.4 16.3 6.2 15.2M6.4 16.8 5.2 15.7" />
      <path d="M13.8 14.5 15 13.4M15.2 15.4 16.4 14.3M16.6 16.3 17.8 15.2M17.6 16.8 18.8 15.7" />
      {/* Base del tronco */}
      <path d="M10.4 21.2h3.2" />
    </svg>
  );
}
