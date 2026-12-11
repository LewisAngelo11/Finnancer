"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import { Select } from "../../ui/select";

const labelClasses =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground";

const FRECUENCIAS = [
  { value: "daily", label: "Diario" },
  { value: "weekly", label: "Semanal" },
  { value: "decennial", label: "Decenal" },
  { value: "biweekly", label: "Quincenal" },
  { value: "monthly", label: "Mensual" },
  { value: "yearly", label: "Anual" },
] as const;

type Frecuencia = (typeof FRECUENCIAS)[number]["value"];
type Ejecucion = "automatic" | "authorization";

const REGLA_POR_FRECUENCIA: Record<Frecuencia, string> = {
  daily: "Se ejecutará todos los días en la hora indicada.",
  weekly: "Se ejecutará cada semana el mismo día de la próxima ejecución.",
  decennial: "Se ejecutará cada 10 días a partir de la próxima ejecución.",
  biweekly: "Se ejecutará los días 15 y el último día de cada mes.",
  monthly: "Se ejecutará cada mes el mismo día de la próxima ejecución.",
  yearly: "Se ejecutará cada año en la misma fecha de la próxima ejecución.",
};

type TransactionScheduleSectionProps = {
  idPrefix: string;
  programmed: boolean;
  onProgrammedChange: (value: boolean) => void;
};

export function TransactionScheduleSection({
  idPrefix,
  programmed,
  onProgrammedChange,
}: TransactionScheduleSectionProps) {
  const [frecuencia, setFrecuencia] = useState<Frecuencia>("biweekly");
  const [ejecucion, setEjecucion] = useState<Ejecucion>("authorization");
  const [avisarDiaAntes, setAvisarDiaAntes] = useState(true);
  // overflow-hidden durante animaciones; visible solo con el panel ya abierto.
  const [clipContent, setClipContent] = useState(true);

  function handleProgrammedToggle() {
    if (programmed) {
      // Cerrar: clip primero, y solo después bajar la bandera (tras pintar).
      setClipContent(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          onProgrammedChange(false);
        });
      });
      return;
    }

    // Abrir: clip activo antes de montar/animar el contenido.
    setClipContent(true);
    onProgrammedChange(true);
  }

  return (
    <div className="rounded-2xl border border-border bg-overlay-soft p-4 sm:p-5">
      <button
        type="button"
        role="switch"
        aria-checked={programmed}
        onClick={handleProgrammedToggle}
        className="flex w-full items-center justify-between gap-4 text-left"
      >
        <span className="flex min-w-0 items-start gap-3">
          <span
            className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${
              programmed
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border bg-overlay text-subtle"
            }`}
          >
            <CalendarClock className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground">
              Programar esta transacción
            </span>
            <span className="mt-0.5 block text-xs leading-relaxed text-subtle">
              Define frecuencia, ejecución y avisos sin salir de este formulario.
            </span>
          </span>
        </span>
        <span
          aria-hidden
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            programmed ? "bg-primary" : "bg-border"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-surface shadow-sm transition-transform ${
              programmed ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {programmed ? (
          <motion.div
            key="schedule-fields"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onAnimationComplete={() => {
              if (programmed) setClipContent(false);
            }}
            className={clipContent ? "overflow-hidden" : "overflow-visible"}
          >
            <div className="mt-5 space-y-5 border-t border-border pt-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${idPrefix}-schedule-frequency`}
                    className={labelClasses}
                  >
                    Frecuencia
                  </label>
                  <Select
                    id={`${idPrefix}-schedule-frequency`}
                    label="Frecuencia"
                    value={frecuencia}
                    onValueChange={(value) =>
                      setFrecuencia(value as Frecuencia)
                    }
                    options={FRECUENCIAS.map((item) => ({
                      value: item.value,
                      label: item.label,
                    }))}
                    icon={CalendarClock}
                  />
                  <p className="mt-2 text-xs leading-relaxed text-subtle">
                    {REGLA_POR_FRECUENCIA[frecuencia]}
                  </p>
                </div>

                <div>
                  <span className={labelClasses}>Ejecución</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        {
                          value: "automatic" as const,
                          label: "Automática",
                          icon: CheckCircle2,
                        },
                        {
                          value: "authorization" as const,
                          label: "Con autorización",
                          icon: ShieldCheck,
                        },
                      ] as const
                    ).map((option) => {
                      const Icon = option.icon;
                      const active = ejecucion === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setEjecucion(option.value)}
                          className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                            active
                              ? "border-transparent bg-primary/10 text-primary ring-1 ring-primary/25"
                              : "border-border bg-overlay text-subtle hover:text-foreground"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="text-center leading-tight">
                            {option.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={avisarDiaAntes}
                onClick={() => setAvisarDiaAntes((prev) => !prev)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  avisarDiaAntes
                    ? "border-primary/25 bg-primary/10"
                    : "border-border bg-overlay hover:border-border"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Bell
                    className={`h-4 w-4 shrink-0 ${
                      avisarDiaAntes ? "text-primary" : "text-subtle"
                    }`}
                  />
                  <span className="min-w-0">
                    <span
                      className={`block text-sm font-medium ${
                        avisarDiaAntes ? "text-foreground" : "text-subtle"
                      }`}
                    >
                      Avisar un día antes
                    </span>
                    <span className="mt-0.5 block text-xs text-subtle">
                      Recibirás un recordatorio antes de la próxima ejecución.
                    </span>
                  </span>
                </span>
                <span
                  aria-hidden
                  className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
                    avisarDiaAntes ? "bg-primary" : "bg-border"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-surface shadow-sm transition-transform ${
                      avisarDiaAntes ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </span>
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
