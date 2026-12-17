"use client";

import { Fragment, type ReactNode } from "react";
import { canales, ordenRubros, rubros, tengoOtra, textoCaracter, type RubroId } from "@/content/rubros";
import { armarBoceto, fraseTengo, type Paso, type Respuestas } from "@/lib/boceto/estado";
import { cn } from "@/lib/utils";
import "./encuesta.css";

/**
 * La oración de la portada: «Tengo una inmobiliaria, un producto nuevo…».
 * Cada palabra es un botón. Es la primera pregunta de la encuesta, y las que
 * siguen la van completando hasta que es el mensaje de WhatsApp.
 */
export function FraseRubros({
  onElegir,
  onAsomar,
  activo,
  className,
}: {
  onElegir: (id: RubroId, boton: HTMLElement) => void;
  onAsomar?: (id: RubroId | null) => void;
  activo?: RubroId;
  className?: string;
}) {
  const ultimo = ordenRubros.length - 1;
  return (
    <p className={cn("frase", className)} onPointerLeave={() => onAsomar?.(null)}>
      Tengo{" "}
      {ordenRubros.map((id, i) => (
        <Fragment key={id}>
          <button
            type="button"
            data-rubro={id}
            data-activo={id === activo || undefined}
            className="frase-palabra"
            onClick={(e) => onElegir(id, e.currentTarget)}
            onPointerEnter={(e) => e.pointerType === "mouse" && onAsomar?.(id)}
            onFocus={() => onAsomar?.(id)}
          >
            {id === "otra" ? tengoOtra : rubros[id].tengo}
          </button>
          {i < ultimo - 1 ? ", " : i === ultimo - 1 ? " u " : "."}
        </Fragment>
      ))}
    </p>
  );
}

/** Lo contestado hasta ahora, como oración. Con `onIr`, cada parte se puede cambiar. */
export function FraseResumen({
  respuestas: r,
  onIr,
  className,
}: {
  respuestas: Respuestas;
  onIr?: (paso: Paso) => void;
  className?: string;
}) {
  if (!r.rubro) return null;
  const b = armarBoceto(r);
  const parte = (paso: Paso, texto: ReactNode, etiqueta: string) =>
    onIr ? (
      <button type="button" className="frase-palabra" onClick={() => onIr(paso)} aria-label={`Cambiar: ${etiqueta}`}>
        {texto}
      </button>
    ) : (
      <span className="text-ink">{texto}</span>
    );
  const [verbo, ...resto] = fraseTengo(r).split(" ");
  const canal = canales.find((c) => c.id === r.canal);
  return (
    <p className={className}>
      {verbo} {parte("rubro", resto.join(" "), resto.join(" "))}
      {r.nombre !== undefined ? (
        b.tieneNombre ? (
          <> que se llama {parte("nombre", b.nombre, b.nombre)}</>
        ) : (
          <> que {parte("nombre", "todavía no tiene nombre", "el nombre")}</>
        )
      ) : null}
      .{r.objetivo ? <> Quiero que {parte("objetivo", b.objetivo.quiero, b.objetivo.quiero)}</> : null}
      {r.caracter ? (
        <>
          {r.objetivo ? " y me" : " Me"} gusta {parte("caracter", textoCaracter[r.caracter].gusta, textoCaracter[r.caracter].gusta)}
        </>
      ) : null}
      {r.objetivo || r.caracter ? "." : null}
      {canal ? <> Hoy me encuentran {parte("canal", canal.frase, canal.frase)}.</> : null}
    </p>
  );
}
