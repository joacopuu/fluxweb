"use client";

import { useSyncExternalStore } from "react";
import { medir } from "@/lib/medir";
import type { Caracter } from "./paletas";
import { armarBoceto, pasoPendiente, validar, type Paso, type Respuestas } from "./estado";

/**
 * La encuesta es una sola y aparece en muchos lugares. Vive acá, fuera de los
 * componentes: cada entrada la abre con lo que su sección ya sabe de la
 * persona, y sigue donde había quedado, también después de recargar.
 */
export type Encuesta = {
  respuestas: Respuestas;
  abierta: boolean;
  paso: Paso;
  /** La entrada que la abrió: para medir, y para volver el foco al cerrar. */
  desde: string;
  origen: HTMLElement | null;
  /** El carácter con el que asomaba la web que se tocó. Se respeta hasta que elija. */
  previa: Caracter;
};

const CLAVE = "fluxweb:boceto";
const vacia: Encuesta = { respuestas: {}, abierta: false, paso: "rubro", desde: "", origen: null, previa: "sobria" };

let estado: Encuesta = vacia;
let leida = false;
const oyentes = new Set<() => void>();

function leer() {
  if (leida || typeof window === "undefined") return;
  leida = true;
  try {
    const guardado = window.localStorage.getItem(CLAVE);
    if (guardado) estado = { ...estado, respuestas: validar(JSON.parse(guardado)) };
  } catch {
    // Sin almacenamiento (modo privado, bloqueado): la encuesta anda igual.
  }
}

function cambiar(parcial: Partial<Encuesta>) {
  estado = { ...estado, ...parcial };
  if (parcial.respuestas) {
    try {
      window.localStorage.setItem(CLAVE, JSON.stringify(parcial.respuestas));
    } catch {}
  }
  oyentes.forEach((o) => o());
}

function suscribir(o: () => void) {
  oyentes.add(o);
  return () => oyentes.delete(o);
}

export function useEncuesta(): Encuesta {
  return useSyncExternalStore(
    suscribir,
    () => {
      leer();
      return estado;
    },
    () => vacia,
  );
}

/** Al cambiar de rubro, el objetivo se conserva solo si el rubro nuevo lo tiene. */
function acomodar(r: Respuestas): Respuestas {
  if (!r.objetivo || !r.rubro) return r;
  const existe = armarBoceto(r).rubro.objetivos.some((o) => o.id === r.objetivo);
  return existe ? r : { ...r, objetivo: undefined };
}

export function abrirEncuesta({
  desde,
  datos = {},
  manda = false,
  origen = null,
  paso,
  previa,
}: {
  desde: string;
  /** Lo que la sección ya sabe. */
  datos?: Respuestas;
  /** `true` si la persona lo acaba de elegir: pisa lo guardado. */
  manda?: boolean;
  origen?: HTMLElement | null;
  paso?: Paso;
  previa?: Caracter;
}) {
  leer();
  const previas = estado.respuestas;
  const respuestas = acomodar(manda ? { ...previas, ...datos } : { ...datos, ...sinVacios(previas) });
  const empezo = Object.keys(previas).length === 0;
  if (empezo) medir("encuesta_empezada", { desde, rubro: respuestas.rubro });
  if (manda && datos.rubro) medir("encuesta_paso", { desde, paso: "rubro", valor: datos.rubro, rubro: datos.rubro });
  cambiar({ respuestas, abierta: true, desde, origen, previa: previa ?? estado.previa, paso: paso ?? pasoPendiente(respuestas) });
}

function sinVacios(r: Respuestas): Respuestas {
  return Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined));
}

export function responder(datos: Respuestas) {
  cambiar({ respuestas: acomodar({ ...estado.respuestas, ...datos }) });
}

/** Deja constancia de que un paso se contestó. Solo opciones, nunca lo escrito. */
export function anotarPaso(paso: Paso, valor?: string) {
  medir("encuesta_paso", { desde: estado.desde, paso, valor, rubro: estado.respuestas.rubro });
}

/** Las respuestas de este instante, para decidir qué falta justo después de contestar. */
export function respuestasAhora() {
  return estado.respuestas;
}

export function irAPaso(paso: Paso) {
  cambiar({ paso });
}

export function cerrarEncuesta() {
  cambiar({ abierta: false });
}

/** Carga un boceto ajeno (el del enlace) como propio, para poder cambiarlo. */
export function adoptar(respuestas: Respuestas) {
  leer();
  cambiar({ respuestas: acomodar(respuestas) });
}

export function empezarDeNuevo() {
  cambiar({ respuestas: {}, paso: "rubro" });
}
