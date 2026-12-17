"use client";
import { useSyncExternalStore, type CSSProperties } from "react";
import { notFound } from "next/navigation";
import { Boceto } from "@/components/boceto/boceto";
import { ordenRubros, rubros, tengoOtra, type RubroId } from "@/content/rubros";
import { armarBoceto } from "@/lib/boceto/estado";

const sub = (f: () => void) => {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
};
const palabra = (id: RubroId) => (id === "otra" ? tengoOtra : rubros[id].tengo);
const alto = (v: string) => ({ "--bo-alto": v }) as CSSProperties;

/** Solo en desarrollo: las tres formas de presentar la encuesta, para compararlas. */
export default function Conceptos() {
  if (process.env.NODE_ENV === "production") notFound();
  const hash = useSyncExternalStore(sub, () => window.location.hash.slice(1), () => "");
  const [c, paso] = hash.split("-");
  const inmo = armarBoceto({ rubro: "inmobiliaria", nombre: "Sierras Propiedades", caracter: "calida" });
  return (
    <div data-lenis-prevent className="fixed inset-0 z-[90] overflow-hidden bg-[#14150e] text-[#f0e9d6]">
      {c === "A" && paso === "1" ? (
        <div className="flex h-full flex-col lg:grid lg:grid-cols-[1.1fr_1fr]">
          <div className="p-6 pt-20 lg:p-16 lg:pt-28">
            <p className="font-display text-[1.7rem] font-medium leading-[1.42] tracking-[-0.02em] lg:text-[3.4rem] lg:leading-[1.3]">
              Tengo{" "}
              {ordenRubros.map((id, i) => (
                <span key={id}>
                  <button className="underline decoration-[#b9bd7a] decoration-2 underline-offset-[6px]">{palabra(id)}</button>
                  {i < ordenRubros.length - 2 ? ", " : i === ordenRubros.length - 2 ? " u " : ". "}
                </span>
              ))}
            </p>
            <p className="mt-4 text-[#a3a58c]">Tocá lo tuyo y mirá tu web.</p>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden rounded-t-2xl max-lg:mx-6 lg:mt-24 lg:rounded-tl-3xl lg:rounded-tr-none" style={alto("80svh")}>
            <Boceto datos={inmo} quieto recorte="portada" />
          </div>
        </div>
      ) : null}
      {c === "A" && paso === "2" ? (
        <div className="flex h-full flex-col lg:flex-row-reverse">
          <div className="min-h-0 flex-1 overflow-hidden" style={alto("calc(100svh - 15rem)")}>
            <Boceto datos={inmo} />
          </div>
          <div className="bg-[#14150e] p-6 lg:flex lg:w-[30rem] lg:flex-col lg:justify-end lg:p-12">
            <p className="text-[0.9375rem] text-[#a3a58c] lg:text-xl">Tengo una inmobiliaria y se llama Sierras Propiedades.</p>
            <p className="mt-2 font-display text-[1.5rem] font-medium leading-tight lg:text-[2.75rem]">¿Cómo la sentís?</p>
            <p className="mt-5 flex justify-between font-display text-xl lg:flex-col lg:gap-3 lg:text-4xl">
              <span className="opacity-50">Sobria</span>
              <span className="italic text-[#b9bd7a]">Cálida</span>
              <span className="opacity-50">Atrevida</span>
              <span className="opacity-50">Exclusiva</span>
            </p>
          </div>
        </div>
      ) : null}
      {c === "B" ? (
        <div className="grid h-full grid-rows-[auto_1fr] gap-6 p-6 pt-20 lg:grid-cols-[1fr_24rem] lg:grid-rows-1 lg:gap-16 lg:p-16 lg:pt-28">
          <div>
            <h1 className="font-display text-[2rem] font-medium leading-none tracking-[-0.03em] lg:text-[4.5rem]">
              {paso === "1" ? "Armá tu web en un minuto." : "¿Cómo la sentís?"}
            </h1>
            <ul className="mt-5 lg:mt-12 lg:max-w-xl">
              {(paso === "1" ? ordenRubros.map(palabra).slice(0, 6) : ["Sobria", "Cálida", "Atrevida", "Exclusiva"]).map((t) => (
                <li key={t} className="border-t border-white/20 py-2 text-lg first-letter:uppercase lg:py-4 lg:text-2xl">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative min-h-0">
            <div className="mx-auto h-[700px] w-[340px] rotate-3 overflow-hidden rounded-[2rem] shadow-2xl" style={alto("700px")}>
              <Boceto datos={inmo} quieto recorte="portada" />
            </div>
          </div>
        </div>
      ) : null}
      {c === "C" ? (
        <div className="flex h-full flex-col p-6 pt-20 lg:p-16 lg:pt-28">
          <h1 className="font-display text-[1.9rem] font-medium leading-[1.02] tracking-[-0.03em] lg:text-[4rem]">
            {paso === "1" ? "¿Cuál se parece a lo tuyo?" : "¿Esta o esta?"}
          </h1>
          <div className="-mx-6 mt-6 flex min-h-0 flex-1 gap-4 overflow-x-auto px-6 lg:mt-10">
            {(paso === "1"
              ? ordenRubros.slice(0, 7).map((r, i) => armarBoceto({ rubro: r, nombre: "", caracter: (["sobria", "atrevida", "calida", "exclusiva"] as const)[i % 4] }))
              : (["calida", "atrevida"] as const).map((k) => armarBoceto({ rubro: "inmobiliaria", nombre: "Sierras Propiedades", caracter: k }))
            ).map((d, i) => (
              <div key={i} className={paso === "1" ? "w-[210px] shrink-0 lg:w-[270px]" : "min-w-0 flex-1"}>
                <div className="overflow-hidden rounded-xl" style={{ height: paso === "1" ? "min(440px, 58svh)" : "60svh" }}>
                  <div style={{ ...alto("680px"), width: 360, height: 700, transformOrigin: "0 0", transform: paso === "1" ? "scale(.62)" : undefined, zoom: paso === "1" ? undefined : 0.46 }}>
                    <Boceto datos={d} quieto recorte="portada" />
                  </div>
                </div>
                <p className="mt-3 first-letter:uppercase">{paso === "1" ? palabra(d.rubro.id) : d.caracter}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
