import { Archive, CheckCircle2, MinusCircle } from "lucide-react";

export function StatusBadge({ status }: { status: "Activo" | "Inactivo" | "Activa" | "Archivada" }) {
  const active = status === "Activo" || status === "Activa";
  const Icon = active ? CheckCircle2 : status === "Archivada" ? Archive : MinusCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
        active
          ? "bg-primary/10 text-primary ring-1 ring-primary/25"
          : "bg-overlay-strong text-muted-foreground"
      }`}
    >
      <Icon className="h-3 w-3" />
      {status}
    </span>
  );
}
