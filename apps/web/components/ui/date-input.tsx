"use client";

import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type DateInputProps = {
  id: string;
  required?: boolean;
  openDown?: boolean;
  value?: string;
  onValueChange?: (value: string) => void;
  defaultValue?: string;
  disabled?: boolean;
};

function isoToDisplay(value?: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return "";

  return `${match[3]}/${match[2]}/${match[1]}`;
}

const WEEK_DAYS = ["LU", "MA", "MI", "JU", "VI", "SÁ", "DO"];

// Da formato automático al input de la fecha
function formatDateInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)]
    .filter(Boolean)
    .join("/");
}

function parseDate(value: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);

  if (!match) {
    return null;
  }

  const [, day, month, year] = match.map(Number);

  const date = new Date(year, month - 1, day);

  // Detecta fechas válidas
  const isValid =
    year >= 1000 &&
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  return isValid ? date : null;
}

function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}

function formatDateForForm(date: Date | null): string {
  if (!date) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isSameDate(first: Date, second: Date): boolean {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getMonthOffset(year: number, month: number): number {
  const firstDay = new Date(year, month, 1).getDay();

  // Convertimos domingo = 0 a lunes = 0.
  return (firstDay + 6) % 7;
}

function getMonthTitle(date: Date): string {
  return date.toLocaleDateString("es-MX", {
    month: "long",
    year: "numeric",
  });
}

export function DateInput({
  id,
  required = false,
  openDown = false,
  value,
  onValueChange,
  defaultValue,
  disabled
}: DateInputProps) {
  const reduceMotion = useReducedMotion();
  const initialDisplay = isoToDisplay(value ?? defaultValue);

  const [displayValue, setDisplayValue] = useState(initialDisplay);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(() => parseDate(initialDisplay) ?? new Date());
  const lastEmittedRef = useRef(value ?? defaultValue ?? "");

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dayButtonRef = useRef<HTMLButtonElement>(null);

  const selectedDate = parseDate(displayValue);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const daysInMonth = getDaysInMonth(year, month);
  const monthOffset = getMonthOffset(year, month);
  const monthTitle = getMonthTitle(cursor);

  // Sincroniza el display si el padre cambia el value (p. ej. reset del form).
  useEffect(() => {
    if (value === undefined) return;
    if (value === lastEmittedRef.current) return;
    console.log("sync desde padre", value);
    lastEmittedRef.current = value;
    setDisplayValue(isoToDisplay(value));
  }, [value]);

  // Cierra el calendario cuando el usuario hace click fuera del componente.
  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (!rootRef.current?.contains(target)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown
      );
    };
  }, [open]);

  // Coloca el foco en el día activo cuando se abre o cambia el mes.
  useEffect(() => {
    if (!open) {
      return;
    }

    dayButtonRef.current?.focus();
  }, [open, cursor]);

  function updateValue(nextDisplay: string) {
    setDisplayValue(nextDisplay);

    const parsed = parseDate(nextDisplay);
    const isInvalid = nextDisplay !== "" && parsed === null;

    inputRef.current?.setCustomValidity(
      isInvalid
        ? "Introduce una fecha válida con el formato dd/mm/aaaa."
        : ""
    );

    if (!onValueChange) return;

    if (nextDisplay === "") {
      lastEmittedRef.current = "";
      onValueChange("");
      return;
    }

    if (parsed) {
      const iso = formatDateForForm(parsed);
      lastEmittedRef.current = iso;
      onValueChange(iso);
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const digitsBeforeCursor = input.value
      .slice(0, input.selectionStart ?? input.value.length)
      .replace(/\D/g, "").length;
    const formatted = formatDateInput(input.value);

    updateValue(formatted);

    // Mantiene el cursor en su lugar al editar o pegar dentro de la fecha.
    const cursorPosition = Math.min(
      digitsBeforeCursor + (digitsBeforeCursor > 2 ? 1 : 0) + (digitsBeforeCursor > 4 ? 1 : 0),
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

    // Al borrar junto a una barra, elimina también el dígito contiguo.
    if (event.key === "Backspace" && input.value[start - 1] === "/") {
      input.setSelectionRange(start - 2, start);
    } else if (event.key === "Delete" && input.value[start] === "/") {
      input.setSelectionRange(start, start + 2);
    }
  }

  function selectDate(date: Date) {
    updateValue(formatDate(date));
    setOpen(false);
    inputRef.current?.focus();
  }

  function clearDate() {
    updateValue("");
    setOpen(false);
    inputRef.current?.focus();
  }

  function selectToday() {
    selectDate(new Date());
  }

  function changeMonth(amount: number) {
    const nextMonth = new Date(
      year,
      month + amount,
      1
    );

    const daysInNextMonth = getDaysInMonth(
      nextMonth.getFullYear(),
      nextMonth.getMonth()
    );

    const day = Math.min(
      cursor.getDate(),
      daysInNextMonth
    );

    nextMonth.setDate(day);
    setCursor(nextMonth);
  }

  function openCalendar() {
    setCursor(selectedDate ?? new Date());
    setOpen(true);
  }

  function handleEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || !open) {
      return;
    }

    event.stopPropagation();
    setOpen(false);
    inputRef.current?.focus();
  }

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    const focusMovedOutside = !event.currentTarget.contains(event.relatedTarget);

    if (focusMovedOutside) {
      setOpen(false);
    }
  }

  function moveCursor(
    date: Date,
    days: number
  ) {
    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + days);
    setCursor(nextDate);
  }

  function handleDayKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    date: Date
  ) {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };

    if (event.key in steps) {
      event.preventDefault();
      moveCursor(date, steps[event.key]);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      const dayOfWeek = (date.getDay() + 6) % 7;
      moveCursor(date, -dayOfWeek);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      const dayOfWeek = (date.getDay() + 6) % 7;
      moveCursor(date, 6 - dayOfWeek);
      return;
    }

    if (event.key === "PageUp") {
      event.preventDefault();
      changeMonth(-1);
      return;
    }

    if (event.key === "PageDown") {
      event.preventDefault();
      changeMonth(1);
    }
  }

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
        <CalendarDays
          className="h-4 w-4 shrink-0 text-subtle"
        />

        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          tabIndex={open ? -1 : undefined}
          required={required}
          value={displayValue}
          placeholder="dd/mm/aaaa"
          aria-describedby={`${id}-hint`}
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
          aria-label="Abrir calendario"
          tabIndex={open ? -1 : undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={`${id}-calendar`}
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
          onClick={() => {
            if (open) {
              setOpen(false);
            } else {
              openCalendar();
            }
          }}
        >
          <CalendarDays className="h-4 w-4" />
        </button>
      </div>

      {/* Valor para el formulario */}
      <input
        type="hidden"
        name={id}
        value={formatDateForForm(selectedDate)}
      />

      {/* Calendario */}
      <AnimatePresence>
        {open && (
          <motion.div
            id={`${id}-calendar`}
            role="dialog"
            aria-label="Elegir fecha"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    scale: 0.1,
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
            }}
            exit={
              reduceMotion
                ? undefined
                : {
                    opacity: 0,
                    scale: 0.1,
                  }
            }
            transition={{
              duration: reduceMotion ? 0 : 0.4,
              ease: [0.16, 1, 0.4, 1],
            }}
            style={{
              transformOrigin: `${openDown ? "calc(100% - 24px) calc(100% - 22px)" : "calc(100% - 24px) 22px"}`,
            }}
            className={
              `${openDown
                ? "bottom-0"
                : "top-0"}
              absolute right-0 z-50
              w-full rounded-2xl
              border border-border
              bg-surface/80
              p-3
              shadow-xl
              backdrop-blur-md`}
          >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                aria-label="Mes anterior"
                onClick={() => changeMonth(-1)}
                className="
                  rounded-lg p-2
                  hover:bg-overlay-strong
                  focus-visible:outline-primary
                "
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span
                aria-live="polite"
                className="
                  text-sm font-semibold
                  capitalize
                "
              >
                {monthTitle}
              </span>

              <button
                type="button"
                aria-label="Mes siguiente"
                onClick={() => changeMonth(1)}
                className="
                  rounded-lg p-2
                  hover:bg-overlay-strong
                  focus-visible:outline-primary
                "
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Días de la semana */}
            <div className="grid grid-cols-7 gap-1">
              {WEEK_DAYS.map((day) => (
                <span
                  key={day}
                  aria-hidden="true"
                  className="
                    py-1
                    text-center
                    text-xs text-subtle
                  "
                >
                  {day}
                </span>
              ))}

              {/* Espacios antes del primer día */}
              {Array.from(
                { length: monthOffset },
                (_, index) => (
                  <span key={`blank-${index}`} />
                )
              )}

              {/* Días del mes */}
              {Array.from(
                { length: daysInMonth },
                (_, index) => {
                  const day = index + 1;
                  const date = new Date(
                    year,
                    month,
                    day
                  );

                  const isSelected =
                    selectedDate !== null &&
                    isSameDate(date, selectedDate);

                  const isToday = isSameDate(
                    date,
                    new Date()
                  );

                  const isCursorDay =
                    day === cursor.getDate();

                  return (
                    <button
                      key={day}
                      ref={
                        isCursorDay
                          ? dayButtonRef
                          : undefined
                      }
                      type="button"
                      tabIndex={
                        isCursorDay ? 0 : -1
                      }
                      aria-label={date.toLocaleDateString(
                        "es-MX",
                        {
                          dateStyle: "full",
                        }
                      )}
                      aria-pressed={isSelected}
                      aria-current={
                        isToday ? "date" : undefined
                      }
                      onClick={() =>
                        selectDate(date)
                      }
                      onKeyDown={(event) =>
                        handleDayKeyDown(
                          event,
                          date
                        )
                      }
                      className={[
                        "aspect-square rounded-lg",
                        "text-sm outline-none",
                        "focus-visible:ring-2",
                        "focus-visible:ring-primary/60",
                        isSelected
                          ? "bg-button font-semibold text-button-foreground"
                          : "text-foreground hover:bg-overlay-strong",
                        isToday && !isSelected
                          ? "font-semibold ring-1 ring-border"
                          : "",
                      ].join(" ")}
                    >
                      {day}
                    </button>
                  );
                }
              )}
            </div>

            {/* Acciones */}
            <div
              className="
                mt-3 flex justify-between
                border-t border-border
                pt-2
              "
            >
              <button
                type="button"
                onClick={clearDate}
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
                onClick={selectToday}
                className="
                  rounded-lg px-3 py-2
                  text-xs font-medium
                  hover:bg-overlay
                  focus-visible:outline-primary
                "
              >
                Hoy
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
