import type {
  ComponentPropsWithoutRef,
  CSSProperties,
} from "react";

type SkeletonProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  radius?: CSSProperties["borderRadius"];
};

/**
 * Placeholder visual para contenido que todavía está cargando.
 * Los valores numéricos de tamaño y radio se interpretan como píxeles.
 */
export function Skeleton({
  width = "100%",
  height = 16,
  radius = 8,
  className,
  style,
  ...props
}: SkeletonProps) {
  const classes = ["skeleton-loader block shrink-0", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      aria-hidden="true"
      className={classes}
      style={{
        ...style,
        width,
        height,
        borderRadius: radius,
      }}
      {...props}
    />
  );
}

export type { SkeletonProps };
