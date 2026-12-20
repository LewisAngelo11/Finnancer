"use client";

type SectionTabsProps<T extends string> = {
  label: string;
  tabs: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function SectionTabs<T extends string>({ label, tabs, value, onChange }: SectionTabsProps<T>) {
  return (
    <div
      className="scrollbar-hidden mt-6 flex gap-4 overflow-x-auto sm:gap-6 border-b border-border"
      role="tablist"
      aria-label={label}
    >
      {tabs.map((item) => {
        const selected = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.id)}
            className={`-mb-px shrink-0 border-b-2 pb-3 text-xs font-medium transition-colors sm:text-sm ${
              selected
                ? "border-primary text-foreground"
                : "border-transparent text-subtle hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
