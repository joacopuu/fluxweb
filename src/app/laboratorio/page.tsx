"use client";
import { useSyncExternalStore } from "react";
import { notFound } from "next/navigation";
import { Boceto } from "@/components/boceto/boceto";
import { armarBoceto, deFragmento } from "@/lib/boceto/estado";

const sub = (f: () => void) => { window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); };

/** Solo en desarrollo: el boceto suelto, para mirarlo y capturarlo. */
export default function Laboratorio() {
  if (process.env.NODE_ENV === "production") notFound();
  const hash = useSyncExternalStore(sub, () => window.location.hash, () => "");
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "auto", zIndex: 90, background: "#000" }} data-lenis-prevent>
      <Boceto datos={armarBoceto(deFragmento(hash))} />
    </div>
  );
}
