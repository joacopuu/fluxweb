"use client";

import { useEffect, useState } from "react";
import { WhatsAppGlyph } from "@/components/brand/mark";
import { BotonArmar } from "@/components/encuesta/entrada";
import { WaLink } from "@/components/ui/wa-link";
import { cn } from "@/lib/utils";

/**
 * Lo que está siempre a mano en el celular: armar la web, y WhatsApp al lado.
 * Aparece cuando la portada quedó atrás y se va cuando el contacto o el pie ya
 * están en pantalla, para no repetir un botón que se está viendo.
 */
export function WhatsAppFab() {
  const [past, setPast] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setCovered(visible.size > 0);
    });
    document.querySelectorAll("[data-fab-hide]").forEach((t) => observer.observe(t));
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  const show = past && !covered;

  return (
    <div
      inert={!show}
      className={cn(
        "fixed bottom-[max(0.9rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-30 flex gap-2 lg:hidden",
        "transition-[transform,opacity] duration-300 ease-ui",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <BotonArmar desde="flotante" className="btn btn-primary shadow-[0_6px_24px_rgba(0,0,0,0.3)]" />
      <WaLink
        context="auto"
        aria-label="Escribinos por WhatsApp"
        className="btn btn-primary !w-12 !px-0 shadow-[0_6px_24px_rgba(0,0,0,0.3)]"
      >
        <WhatsAppGlyph className="h-5 w-5" />
      </WaLink>
    </div>
  );
}
