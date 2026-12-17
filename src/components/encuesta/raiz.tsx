"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useEncuesta } from "@/lib/boceto/encuesta";

const cargar = () => import("./taller");
const Taller = dynamic(cargar, { ssr: false });

/**
 * Monta el taller cuando alguna entrada lo abre. El código viaja aparte y se
 * trae cuando el navegador está libre (o con el primer gesto), así el primer
 * toque responde al instante sin pesar en la carga.
 */
export function EncuestaRaiz() {
  const { abierta } = useEncuesta();

  useEffect(() => {
    const pedir = () => void cargar();
    window.addEventListener("pointerdown", pedir, { once: true, passive: true });
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 2500));
    const id = idle(pedir, { timeout: 6000 });
    return () => {
      window.removeEventListener("pointerdown", pedir);
      (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
    };
  }, []);

  return abierta ? <Taller /> : null;
}
