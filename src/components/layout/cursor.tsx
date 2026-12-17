"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor con estados. Aparece solo sobre elementos con `data-cursor="Texto"`
 * y dice qué va a pasar ("Ver caso", "Arrastrá", "Abrir"). Solo existe con
 * puntero fino: en touch no se monta nada.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const text = label.current;
    if (!el || !text) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    let cleanup = () => {};
    let cancelled = false;
    // GSAP se descarga solo si hay puntero fino: en un teléfono no hace falta.
    import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
      let shown = false;

      const show = (value: string) => {
        text.textContent = value;
        if (shown) return;
        shown = true;
        gsap.to(el, {
          scale: 1,
          opacity: 1,
          duration: 0.3,
          ease: "power3.out",
          overwrite: "auto",
        });
      };
      const hide = () => {
        if (!shown) return;
        shown = false;
        gsap.to(el, {
          scale: 0.6,
          opacity: 0,
          duration: 0.18,
          ease: "power2.out",
          overwrite: "auto",
        });
      };
      // Con qué etiqueta corresponde mostrarse sobre un elemento.
      const read = (under: Element | null) => {
        const value = under?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
        if (value) show(value);
        else hide();
      };
      let last: { x: number; y: number } | null = null;
      const move = (e: PointerEvent) => {
        last = { x: e.clientX, y: e.clientY };
        xTo(e.clientX);
        yTo(e.clientY);
        read(e.target as Element | null);
      };
      // Al scrollear sin mover el mouse no hay `pointermove`, pero lo que quedó
      // debajo del puntero ya es otra cosa: se vuelve a mirar, una vez por
      // cuadro. Antes el círculo quedaba pegado con la etiqueta anterior.
      let frame = 0;
      const recheck = () => {
        if (!last || frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (last) read(document.elementFromPoint(last.x, last.y));
        });
      };
      gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0.6, opacity: 0 });
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("scroll", recheck, { passive: true });
      document.addEventListener("pointerleave", hide);
      window.addEventListener("blur", hide);
      cleanup = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("scroll", recheck);
        document.removeEventListener("pointerleave", hide);
        window.removeEventListener("blur", hide);
      };
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-24 w-24 items-center justify-center rounded-full bg-accent text-center text-on-accent opacity-0 will-change-transform [@media(hover:hover)_and_(pointer:fine)]:flex"
    >
      <span
        ref={label}
        className="px-2 text-[0.8125rem] font-medium leading-tight"
      />
    </div>
  );
}
