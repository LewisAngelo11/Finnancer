"use client";

import { motion, AnimatePresence } from "motion/react";
import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import { Check, ChevronDown } from "lucide-react";

type Option = {
  value: string;
  label: string;
};

type SelectProps = {
  id?: string;
  label: string;
  options: Option[];
  defaultValue?: string;
  value?: string;
  icon?: ComponentType<{ className?: string }>;
  compact?: boolean;
  required?: boolean;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
};

export function Select({
  id,
  label,
  options,
  defaultValue = "",
  value: controlledValue,
  icon: Icon,
  compact = false,
  required = false,
  disabled = false,
  onValueChange,
}: SelectProps) {
  const generatedId = useId();
  const listId = `${id ?? generatedId}-options`;

  const [internalValue, setInternalValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef({ text: "", time: 0 });

  const value = controlledValue ?? internalValue;

  const selectedOption = options.find((option) => option.value === value);
  const selectedIndex = options.findIndex((option) => option.value === value);

  // Cierra el dropdown cuando el usuario hace click fuera del componente.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (!rootRef.current?.contains(target)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  // Mantiene visible la opción activa cuando el usuario navega con el teclado.
  useEffect(() => {
    if (!open) return;

    const activeOption = document.getElementById(
      `${listId}-${activeIndex}`
    );

    activeOption?.scrollIntoView({
      block: "nearest",
    });
  }, [activeIndex, open, listId]);

  function selectOption(index: number) {
    const option = options[index];

    if (!option) return;

    if (controlledValue === undefined) {
      setInternalValue(option.value);
    }
    
    onValueChange?.(option.value);
    setOpen(false);
  }

  function openSelect() {
    setActiveIndex(Math.max(0, selectedIndex));
    setOpen(true);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    const navigationKeys = ["ArrowDown", "ArrowUp", "Home", "End"];

    if (navigationKeys.includes(event.key)) {
      event.preventDefault();

      const currentIndex = open
        ? activeIndex
        : Math.max(0, selectedIndex);

      let nextIndex = currentIndex;

      if (event.key === "ArrowDown") nextIndex = currentIndex + 1;
      if (event.key === "ArrowUp") nextIndex = currentIndex - 1;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = options.length - 1;

      const boundedIndex = Math.max(0, Math.min(options.length - 1, nextIndex));

      setActiveIndex(boundedIndex);
      setOpen(true);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (open) {
        selectOption(activeIndex);
      } else {
        openSelect();
      }

      return;
    }

    if (event.key === "Escape") {
      if (open) {
        event.stopPropagation();
      }

      setOpen(false);
      return;
    }

    handleTypeahead(event);
  }

  function handleTypeahead(
    event: React.KeyboardEvent<HTMLButtonElement>
  ) {
    const isCharacterKey =
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey;

    if (!isCharacterKey) return;
    const now = Date.now();

    const searchText = now - searchRef.current.time < 700
      ? searchRef.current.text + event.key
      : event.key;

    searchRef.current = {
      text: searchText,
      time: now,
    };

    const index = options.findIndex((option) =>
      option.label
        .toLocaleLowerCase("es")
        .startsWith(searchText.toLocaleLowerCase("es"))
    );

    if (index === -1) return;
    setActiveIndex(index);
    if (!open) {
      if (controlledValue === undefined) {
        setInternalValue(options[index].value);
      }
      onValueChange?.(options[index].value);
    }
  }

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }

  const buttonClasses = [
    "flex w-full items-center gap-3",
    "rounded-xl border text-left text-sm",
    "outline-none transition-colors",
    "focus-visible:ring-2 focus-visible:ring-primary/40",
    compact
      ? "bg-surface px-3.5 py-2.5"
      : "bg-overlay px-4 py-3",
    disabled
      ? "cursor-not-allowed border-border opacity-60"
      : open
        ? "border-primary opacity-0 pointer-events-none"
        : "border-border hover:border-subtle/50",
  ].join(" ");

  return (
    <div
      ref={rootRef}
      className="relative min-w-50"
      onBlur={handleBlur}
    >
      {/* Conserva el espacio y el foco mientras el menú ocupa su lugar. */}
      <button
        id={id}
        type="button"
        role="combobox"
        aria-label={label}
        aria-required={required}
        aria-disabled={disabled}
        disabled={disabled}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-activedescendant={
          open ? `${listId}-${activeIndex}` : undefined
        }
        className={buttonClasses}
        onClick={() => {
          if (disabled) return;

          if (open) {
            setOpen(false);
          } else {
            openSelect();
          }
        }}
        onKeyDown={handleKeyDown}
      >
        {Icon && (
          <Icon className="h-4 w-4 shrink-0 text-subtle" />
        )}

        <span
          className={[
            "flex-1 truncate",
            compact
              ? "text-muted-foreground"
              : "text-foreground",
          ].join(" ")}
        >
          {selectedOption?.label ?? label}
        </span>

        <ChevronDown
          className={[
            "h-4 w-4 shrink-0 text-subtle transition-transform",
            open ? "rotate-180" : "",
          ].join(" ")}
        />
      </button>

      {id && (
        <input
          type="hidden"
          name={id}
          value={value}
        />
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            id={listId}
            role="listbox"
            aria-label={label}
            initial={{
              height: 0,
              opacity: 0,
            }}
            animate={{
              height: "auto",
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
            }}
            transition={{
              height: {
                duration: 0.55,
                ease: [0.16, 1, 0.3, 1],
              },
              opacity: {
                duration: 0.2,
                ease: "easeOut",
              },
            }}
            className="
              absolute left-0 top-0 z-50
              w-full min-w-44 max-h-60
              overflow-y-auto
              rounded-xl
              border border-border
              bg-surface/80
              p-1.5 scrollbar-hidden
              whitespace-nowrap
              shadow-xl
              backdrop-blur-md
            "
          >
            {options.map((option, index) => {
              const isActive = index === activeIndex;
              const isSelected = option.value === value;

              return (
                <motion.div
                  key={option.value}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onPointerMove={() => setActiveIndex(index)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    duration: 0.2,
                    delay: index * 0.015,
                  }}
                  onMouseDown={(event) => {
                    event.preventDefault();
                  }}
                  onClick={() => selectOption(index)}
                  className={[
                    "flex cursor-pointer items-center gap-3",
                    "rounded-lg px-3 py-2.5 text-sm overflow-hidden",
                    isActive ? "bg-overlay-strong" : "",
                    isSelected
                      ? "font-medium text-foreground"
                      : "text-muted-foreground",
                  ].join(" ")}
                >
                  <span className="flex-1 truncate">
                    {option.label}
                  </span>

                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0" />
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
