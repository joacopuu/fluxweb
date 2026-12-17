"use client";

import { useEffect, useMemo, useSyncExternalStore, type CSSProperties } from "react";
import { Boceto } from "@/components/boceto/boceto";
import { aFragmento, armarBoceto, completa, deFragmento } from "@/lib/boceto/estado";
import { abrirEncuesta, adoptar, useEncuesta } from "@/lib/boceto/encuesta";
import { medir } from "@/lib/medir";
import { AccionesFinal } from "./acciones";
import { BotonArmar } from "./entrada";
import "./encuesta.css";

const suscribir = (f: () => void) => {
  window.addEventListener("hashchange", f);
  return () => window.removeEventListener("hashchange", f);
};

/**
 * Lo que abre quien recibe el enlace: la web, entera, y al pie qué puede hacer
 * con ella. Todo sale del fragmento de la URL, que no pasa por el servidor.
 */
export function VerBoceto() {
  const hash = useSyncExternalStore(
    suscribir,
    () => window.location.hash,
    () => null,
  );
  const { abierta, desde, respuestas } = useEncuesta();
  const r = useMemo(() => deFragmento(hash ?? ""), [hash]);
  const b = useMemo(() => armarBoceto(r), [r]);
  const hay = Boolean(r.rubro);

  useEffect(() => {
    if (hay) medir("boceto_abierto", { rubro: r.rubro, valor: r.caracter });
  }, [hay, r.rubro, r.caracter]);

  // Si la cambió desde acá, al cerrar el taller el enlace es el de la nueva.
  useEffect(() => {
    if (abierta || !desde.startsWith("enlace") || !respuestas.rubro) return;
    const nuevo = `#${aFragmento(respuestas)}`;
    if (nuevo === window.location.hash) return;
    window.history.replaceState(null, "", nuevo);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, [abierta, desde, respuestas]);

  if (hash === null) return <main id="contenido" className="min-h-svh" />;
  if (!hay)
    return (
      <main id="contenido" data-zone-skin="tinta" className="wrap flex min-h-svh flex-col justify-center pb-16 pt-28">
        <h1 className="t-display max-w-[14ch]">
          A este enlace le falta el <em>boceto</em>.
        </h1>
        <p className="t-lead mt-6 max-w-[38ch] text-muted">
          Puede que se haya cortado al copiarlo. Pedilo de nuevo, o armá uno tuyo: son cinco toques.
        </p>
        <div className="mt-8">
          <BotonArmar desde="boceto_vacio" />
        </div>
      </main>
    );

  return (
    <main id="contenido" className="ver-boceto" style={{ "--bo-alto": "calc(100svh - 9rem)" } as CSSProperties} data-oculto={abierta || undefined}>
      <h1 className="sr-only">{b.tieneNombre ? `El boceto de ${b.nombre}` : "Un boceto hecho en FluxWeb"}</h1>
      <Boceto datos={b} entra />
      <div className="ver-barra" data-skin="tinta">
        <div className="min-w-0 max-lg:hidden">
          <p className="truncate font-display text-[1.375rem] font-medium">
            {b.tieneNombre ? `Así quedaría ${b.nombre}` : "Así quedaría esta web"}
          </p>
          <p className="t-small text-muted">Boceto hecho en FluxWeb. El diseño final se hace a medida.</p>
        </div>
        <div className="lg:w-[25rem]">
          <AccionesFinal respuestas={r} sinEmail desde="enlace" />
          <div className="flex flex-wrap justify-between gap-x-5">
            <button
              type="button"
              className="taller-enlace"
              onClick={(e) => {
                adoptar(r);
                abrirEncuesta({ desde: "enlace", origen: e.currentTarget, paso: completa(r) ? "final" : undefined });
              }}
            >
              Cambiarle algo
            </button>
            <button
              type="button"
              className="taller-enlace"
              onClick={(e) => {
                // Quien ya tenía la suya empezada, la sigue.
                if (aFragmento(respuestas) === aFragmento(r)) adoptar({});
                abrirEncuesta({ desde: "enlace_nueva", origen: e.currentTarget });
              }}
            >
              Armar la mía
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
