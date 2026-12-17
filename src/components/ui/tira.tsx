"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Tira horizontal con scroll nativo: en el teléfono manda la física del
 * teléfono. En escritorio suma dos flechas, porque no todo mouse tiene rueda
 * horizontal.
 */
export function Tira({ children, etiqueta, className }: { children: ReactNode; etiqueta: string; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [borde, setBorde] = useState<"inicio" | "fin" | null>("inicio");
  const mover = (sentido: 1 | -1) => {
    const el = ref.current;
    const paso = (el?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 400;
    el?.scrollBy({
      left: sentido * (paso + 16),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };
  const leer = () => {
    const el = ref.current;
    if (!el) return;
    setBorde(el.scrollLeft < 8 ? "inicio" : el.scrollLeft + el.clientWidth > el.scrollWidth - 8 ? "fin" : null);
  };
  return (
    <div className={className}>
      <ul ref={ref} className="tira" aria-label={etiqueta} onScroll={leer}>
        {children}
      </ul>
      <div className="wrap mt-5 hidden gap-2 [@media(hover:hover)_and_(pointer:fine)]:flex">
        {([-1, 1] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => mover(s)}
            disabled={borde === (s < 0 ? "inicio" : "fin")}
            aria-label={s < 0 ? "Anterior" : "Siguiente"}
            className={cn("btn btn-ghost !min-h-12 !w-12 !px-0")}
          >
            {s < 0 ? (
              <ArrowLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <ArrowRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
