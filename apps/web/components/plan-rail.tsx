"use client";

import { useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function PlanRail({ children }: { children: ReactNode }) {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: number) => {
    const rail = railRef.current;
    const card = rail?.firstElementChild;
    if (!rail || !card) return;

    const gap = Number.parseFloat(getComputedStyle(rail).columnGap) || 0;
    rail.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: "smooth",
    });
  };

  return (
    <div>
      <div
        ref={railRef}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {children}
      </div>
      <div className="mt-8 flex items-center justify-center gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Plan anterior"
          className="btn-glow grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/10"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label="Plan siguiente"
          className="btn-glow grid h-11 w-11 place-items-center rounded-full bg-white text-black transition-colors hover:bg-neutral-200"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
