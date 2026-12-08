"use client";

import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { Clock } from "lucide-react";

type TimeInputProps = {
  id: string;
  required?: boolean;
  openDown?: boolean;
  /** Valor controlado en formato HH:mm */
  value?: string;
  onValueChange?: (value: string) => void;
  defaultValue?: string;
  disabled?: boolean;
};

const HOURS = Array.from({ length: 24 }, (_, index) => index);
const MINUTES = Array.from({ length: 60 }, (_, index) => index * 1);

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

// Da formato automático al input de la hora
function formatTimeInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  return [digits.slice(0, 2), digits.slice(2)].filter(Boolean).join(":");
}

function parseTime(value: string): { hours: number; minutes: number } | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);

  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  return hours < 24 && minutes < 60 ? { hours, minutes } : null;
}

function formatTime(hours: number, minutes: number): string {
  return `${pad(hours)}:${pad(minutes)}`;
}

function centerInColumn(element: HTMLElement | null) {
  const column = element?.parentElement;

  if (!element || !column) return;

  column.scrollTop =
    element.offsetTop - column.clientHeight / 2 + element.clientHeight / 2;
}

// Mueve el foco entre las opciones de una columna con las flechas.
function handleColumnKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

  event.preventDefault();

  const options = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>("button")
  );
  const current = options.indexOf(document.activeElement as HTMLButtonElement);
  const next = event.key === "ArrowDown" ? current + 1 : current - 1;

  options[Math.min(Math.max(next, 0), options.length - 1)]?.focus();
}

export function TimeInput({
  id,
  required = false,
  openDown = false,
  value,
  onValueChange,
  defaultValue,
  disabled
}: TimeInputProps) {
  const reduceMotion = useReducedMotion();

  const initialDisplay = parseTime(value ?? defaultValue ?? "")
    ? (value ?? defaultValue ?? "")
    : "";

  const [displayValue, setDisplayValue] = useState(initialDisplay);
  const [open, setOpen] = useState(false);
  const lastEmittedRef = useRef(value ?? defaultValue ?? "");

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hourRef = useRef<HTMLButtonElement>(null);
  const minuteRef = useRef<HTMLButtonElement>(null);

  const selectedTime = parseTime(displayValue);

  // Sincroniza el display si el padre cambia el value (p. ej. reset del form).
  useEffect(() => {
    if (value === undefined) return;
    if (value === lastEmittedRef.current) return;

    lastEmittedRef.current = value;
    setDisplayValue(parseTime(value) ? value : "");
  }, [value]);

  // Cierra el selector cuando el usuario hace click fuera del componente.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  // Centra la hora y los minutos seleccionados al abrir el selector.
  useEffect(() => {
    if (!open) return;

    centerInColumn(hourRef.current);
    centerInColumn(minuteRef.current);
    hourRef.current?.focus({ preventScroll: true });
  }, [open]);

  function updateValue(nextDisplay: string) {
    setDisplayValue(nextDisplay);

    const parsed = parseTime(nextDisplay);
    const isInvalid = nextDisplay !== "" && parsed === null;

    inputRef.current?.setCustomValidity(
      isInvalid ? "Introduce una hora válida con el formato hh:mm (24 horas)." : ""
    );

    if (!onValueChange) return;

    if (nextDisplay === "") {
      lastEmittedRef.current = "";
      onValueChange("");
      return;
    }

    if (parsed) {
      const committed = formatTime(parsed.hours, parsed.minutes);
      lastEmittedRef.current = committed;
      onValueChange(committed);
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const digitsBeforeCursor = input.value
      .slice(0, input.selectionStart ?? input.value.length)
      .replace(/\D/g, "").length;
    const formatted = formatTimeInput(input.value);

    updateValue(formatted);

    // Mantiene el cursor en su lugar al editar o pegar dentro de la hora.
    const cursorPosition = Math.min(
      digitsBeforeCursor + (digitsBeforeCursor > 2 ? 1 : 0),
      formatted.length
    );

    requestAnimationFrame(() => {
      input.setSelectionRange(cursorPosition, cursorPosition);
    });
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const start = input.selectionStart;

    if (start === null || start !== input.selectionEnd) return;

    // Al borrar junto a los dos puntos, elimina también el dígito contiguo.
    if (event.key === "Backspace" && input.value[start - 1] === ":") {
      input.setSelectionRange(start - 2, start);
    } else if (event.key === "Delete" && input.value[start] === ":") {
      input.setSelectionRange(start, start + 2);
    }
  }

  function selectHour(hours: number) {
    updateValue(formatTime(hours, selectedTime?.minutes ?? 0));
  }

  function selectMinutes(minutes: number) {
    updateValue(formatTime(selectedTime?.hours ?? new Date().getHours(), minutes));
    setOpen(false);
    inputRef.current?.focus();
  }

  function selectNow() {
    const now = new Date();

    updateValue(formatTime(now.getHours(), now.getMinutes()));
    setOpen(false);
    inputRef.current?.focus();
  }

  function clearTime() {
    updateValue("");
    setOpen(false);
    inputRef.current?.focus();
  }

  function handleEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || !open) return;

    event.stopPropagation();
    setOpen(false);
    inputRef.current?.focus();
  }

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
    }
  }

  const optionClasses = (active: boolean) =>
    [
      "w-full shrink-0 rounded-lg py-2 text-center text-sm tabular-nums outline-none",
      "focus-visible:ring-2 focus-visible:ring-primary/60",
      active
        ? "bg-button font-semibold text-button-foreground"
        : "text-foreground hover:bg-overlay-strong",
    ].join(" ");

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={handleBlur}
      onKeyDown={handleEscape}
    >
      {/* Input */}
      <div
        style={{ pointerEvents: open ? "none" : undefined }}
        className={[
          "flex items-center gap-3 rounded-xl border border-border bg-overlay px-4",
          "transition-[opacity,border-color] duration-200 ease-out motion-reduce:transition-none",
          disabled
            ? "cursor-not-allowed border-border opacity-60"
            : "focus-within:border-primary/50",
          !disabled && open ? "opacity-0" : "",
          !disabled && !open ? "opacity-100" : "",
        ].join(" ")}
      >
        <Clock className="h-4 w-4 shrink-0 text-subtle" />

        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          tabIndex={open ? -1 : undefined}
          required={required}
          value={displayValue}
          placeholder="hh:mm"
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          disabled={disabled}
          className="
            min-w-0 w-full
            bg-transparent py-3
            text-sm text-foreground
            outline-none
            placeholder:text-faint
            disabled:cursor-not-allowed
          "
        />

        <button
          type="button"
          aria-label="Abrir selector de hora"
          tabIndex={open ? -1 : undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={`${id}-picker`}
          disabled={disabled}
          className="
            -mr-2 rounded-lg p-2
            text-subtle
            outline-none
            hover:bg-overlay-strong
            focus-visible:ring-2
            focus-visible:ring-primary/40
            disabled:pointer-events-none
          "
          onClick={() => setOpen((current) => !current)}
        >
          <Clock className="h-4 w-4" />
        </button>
      </div>

      {/* Valor para el formulario */}
      <input
        type="hidden"
        name={id}
        value={selectedTime ? formatTime(selectedTime.hours, selectedTime.minutes) : ""}
      />

      {/* Selector */}
      <AnimatePresence>
        {open && (
          <motion.div
            id={`${id}-picker`}
            role="dialog"
            aria-label="Elegir hora"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.1 }}
            transition={{
              duration: reduceMotion ? 0 : 0.4,
              ease: [0.16, 1, 0.4, 1],
            }}
            style={{
              transformOrigin: openDown
                ? "calc(100% - 24px) calc(100% - 22px)"
                : "calc(100% - 24px) 22px",
            }}
            className={`${openDown ? "bottom-0" : "top-0"}
              absolute right-0 z-50
              w-full min-w-56 rounded-2xl
              border border-border
              bg-surface/80
              p-3
              shadow-xl
              backdrop-blur-md`}
          >
            {/* Header */}
            <div className="mb-2 grid grid-cols-2 gap-2 text-center text-xs text-subtle">
              <span>Hora</span>
              <span>Minutos</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div
                role="listbox"
                aria-label="Hora"
                onKeyDown={handleColumnKeyDown}
                className="relative flex max-h-48 flex-col gap-1 overflow-y-auto pr-1"
              >
                {HOURS.map((hours) => {
                  const isSelected = selectedTime?.hours === hours;
                  const isFocusTarget = selectedTime
                    ? isSelected
                    : hours === new Date().getHours();

                  return (
                    <button
                      key={hours}
                      ref={isFocusTarget ? hourRef : undefined}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => selectHour(hours)}
                      className={optionClasses(isSelected)}
                    >
                      {pad(hours)}
                    </button>
                  );
                })}
              </div>

              <div
                role="listbox"
                aria-label="Minutos"
                onKeyDown={handleColumnKeyDown}
                className="relative flex max-h-48 flex-col gap-1 overflow-y-auto pr-1"
              >
                {MINUTES.map((minutes) => {
                  const isSelected = selectedTime?.minutes === minutes;

                  return (
                    <button
                      key={minutes}
                      ref={isSelected ? minuteRef : undefined}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => selectMinutes(minutes)}
                      className={optionClasses(isSelected)}
                    >
                      {pad(minutes)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Acciones */}
            <div className="mt-3 flex justify-between border-t border-border pt-2">
              <button
                type="button"
                onClick={clearTime}
                className="
                  rounded-lg px-3 py-2
                  text-xs text-subtle
                  hover:bg-overlay
                  focus-visible:outline-primary
                "
              >
                Limpiar
              </button>

              <button
                type="button"
                onClick={selectNow}
                className="
                  rounded-lg px-3 py-2
                  text-xs font-medium
                  hover:bg-overlay
                  focus-visible:outline-primary
                "
              >
                Ahora
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
