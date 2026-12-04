"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export function ProductRail({
  children,
  label,
  previousLabel,
  nextLabel
}: {
  children: ReactNode;
  label: string;
  previousLabel: string;
  nextLabel: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [canPrevious, setCanPrevious] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    setCanPrevious(rail.scrollLeft > 8);
    setCanNext(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 8);
  }, []);

  useEffect(() => {
    update();
    const rail = railRef.current;
    if (!rail) return;
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      rail.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  function scroll(direction: -1 | 1) {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({
      left: direction * Math.max(rail.clientWidth * 0.8, 260),
      behavior: "smooth"
    });
  }

  return (
    <div className="product-rail-shell" aria-label={label}>
      <div className="product-rail" ref={railRef}>
        {children}
      </div>
      <div className="rail-controls">
        <button
          type="button"
          aria-label={previousLabel}
          onClick={() => scroll(-1)}
          disabled={!canPrevious}
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          aria-label={nextLabel}
          onClick={() => scroll(1)}
          disabled={!canNext}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
