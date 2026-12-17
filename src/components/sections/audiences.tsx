import type { CSSProperties } from "react";
import { audiences } from "@/content/audiences";
import { rubros } from "@/content/rubros";
import { BotonArmar } from "@/components/encuesta/entrada";
import { paletas } from "@/lib/boceto/paletas";
import { Tira } from "@/components/ui/tira";

/**
 * Lo que ya está pensando cada uno, y lo que le contestamos. Una tira de
 * afiches que se recorre con el dedo: cada rubro con el color y la escena de
 * su boceto, para que se vea a dónde lleva el botón.
 */
export function Audiences() {
  return (
    <section
      data-zone-skin="noche"
      data-zone-wa="publico"
      className="cv overflow-hidden py-[clamp(4.25rem,7.5vw,7.5rem)]"
      aria-labelledby="publico-titulo"
    >
      <h2 id="publico-titulo" className="t-title wrap max-w-[20ch] !mx-0 lg:!max-w-none">
        Lo que ya estás <em>pensando</em>.
      </h2>
      <Tira etiqueta="Dudas de cada rubro y nuestra respuesta" className="mt-[clamp(1.75rem,3.5vw,3rem)]">
        {audiences.map((a) => {
          const p = paletas[a.rubro][a.caracter];
          return (
            <li
              key={a.rubro}
              className="afiche"
              style={
                {
                  "--bg": p.fondo,
                  "--ink": p.tinta,
                  "--accent": p.acento,
                  "--on-accent": p.sobre,
                } as CSSProperties
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/boceto/${a.rubro}/${a.caracter}-${a.pieza}.webp`}
                alt=""
                width={720}
                height={720}
                loading="lazy"
                decoding="async"
                data-recortada={(a.caracter === "atrevida" && a.rubro !== "inmobiliaria") || undefined}
              />
              <div className="afiche-texto">
                <p className="t-body">Tengo {rubros[a.rubro].tengo}.</p>
                <p className="t-lead italic">«{a.objection}»</p>
                <h3 className="t-sub !text-[clamp(1.6rem,2.3vw,2.4rem)]">{a.answer}</h3>
                <BotonArmar
                  desde={`duda_${a.rubro}`}
                  datos={{ rubro: a.rubro, ...(a.canal ? { canal: a.canal } : {}) }}
                  manda
                />
              </div>
            </li>
          );
        })}
      </Tira>
    </section>
  );
}
