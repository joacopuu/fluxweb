"use client";

import { useMemo, useRef, type CSSProperties } from "react";
import { Boceto } from "@/components/boceto/boceto";
import { BotonArmar } from "@/components/encuesta/entrada";
import { armarBoceto, completa, punto, type Respuestas } from "@/lib/boceto/estado";
import { abrirEncuesta, useEncuesta } from "@/lib/boceto/encuesta";

const ejemplo: Respuestas = { rubro: "marca", caracter: "atrevida" };

/**
 * El tercer trabajo es el de quien está leyendo. Si ya empezó su boceto, acá
 * está, al lado de los de los clientes, y la página toma sus colores: es la
 * misma idea de las pieles, con la persona adentro.
 */
export function ElTuyo() {
  const { respuestas } = useEncuesta();
  const empezada = Boolean(respuestas.rubro);
  const b = useMemo(() => armarBoceto(empezada ? respuestas : ejemplo), [empezada, respuestas]);
  const marco = useRef<HTMLDivElement>(null);
  const p = b.paleta;
  const piel = empezada
    ? ({
        "--bg": p.fondo,
        "--ink": p.tinta,
        "--muted": `color-mix(in srgb, ${p.tinta} 78%, ${p.fondo})`,
        "--accent": p.acento,
        "--on-accent": p.sobre,
        "--line-strong": `color-mix(in srgb, ${p.tinta} 40%, transparent)`,
      } as CSSProperties)
    : undefined;

  return (
    <section
      data-zone-skin="tinta"
      data-zone-wa="fluxweb"
      data-fab-hide
      className="bg-bg text-ink transition-colors duration-700"
      style={piel}
      aria-labelledby="el-tuyo"
    >
      <div className="wrap pb-[clamp(2rem,4vw,3.5rem)] pt-[clamp(4.25rem,7.5vw,7.5rem)]">
        <h2 id="el-tuyo" className="t-display max-w-[14ch] [overflow-wrap:anywhere]">
          {empezada ? (
            b.tieneNombre ? (
              punto(`Y este es ${b.nombre}`)
            ) : (
              <>Y este es el tuyo.</>
            )
          ) : (
            <>
              El próximo es el <em>tuyo</em>.
            </>
          )}
        </h2>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5">
          <p className="t-lead max-w-[36ch] text-muted">
            {empezada
              ? completa(respuestas)
                ? "Quedó guardado como lo dejaste. Todavía le podés cambiar todo."
                : "Quedó a medio armar. Le faltan un par de toques."
              : "Ponele el nombre, decinos qué tiene que lograr y elegí cómo se siente. Se arma mientras contestás."}
          </p>
          <BotonArmar desde="el_tuyo" />
        </div>
      </div>
      <div
        ref={marco}
        data-origen
        className="relative h-[clamp(26rem,72svh,52rem)] w-full overflow-hidden"
        style={{ "--bo-alto": "clamp(26rem, 72svh, 52rem)" } as CSSProperties}
      >
        <Boceto datos={b} recorte="portada" quieto />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Armar mi web"
          data-cursor="Armar mi web"
          className="absolute inset-0 z-10 cursor-pointer"
          onClick={() => abrirEncuesta({ desde: "el_tuyo", origen: marco.current })}
        />
      </div>
    </section>
  );
}
