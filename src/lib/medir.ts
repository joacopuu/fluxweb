/**
 * Medición propia, sin cookies ni identificadores: se cuenta qué pasó, nunca
 * quién. No viajan el nombre, el texto libre ni el enlace del boceto.
 * La ruta que lo recibe es `app/api/evento/route.ts`.
 */
export const eventos = [
  "encuesta_vista",
  "encuesta_empezada",
  "encuesta_paso",
  "encuesta_terminada",
  "encuesta_compartida",
  "boceto_abierto",
  "whatsapp",
  "email",
] as const;
export type Evento = (typeof eventos)[number];

export type DatosEvento = {
  /** Desde qué parte del sitio. */
  desde?: string;
  /** El paso contestado: rubro, nombre, objetivo, caracter o canal. */
  paso?: string;
  /** La opción elegida (nunca texto escrito por la persona). */
  valor?: string;
  rubro?: string;
};

const CLAVE_EQUIPO = "fluxweb:equipo";

/**
 * Las visitas del equipo no cuentan. Se marca el navegador una vez entrando a
 * `/?equipo=1` (y `/?equipo=0` lo desmarca).
 */
function esDelEquipo() {
  try {
    const marca = new URLSearchParams(window.location.search).get("equipo");
    if (marca === "1") window.localStorage.setItem(CLAVE_EQUIPO, "1");
    if (marca === "0") window.localStorage.removeItem(CLAVE_EQUIPO);
    return window.localStorage.getItem(CLAVE_EQUIPO) === "1";
  } catch {
    return false;
  }
}

export function medir(evento: Evento, datos: DatosEvento = {}) {
  if (typeof window === "undefined" || esDelEquipo()) return;
  // Quien pidió que no lo midan, no se mide.
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.globalPrivacyControl || nav.doNotTrack === "1") return;
  const cuerpo = JSON.stringify({ evento, ...datos, ancho: window.innerWidth < 768 ? "celular" : "escritorio" });
  try {
    if (navigator.sendBeacon?.("/api/evento", new Blob([cuerpo], { type: "application/json" }))) return;
  } catch {
    // Sigue abajo.
  }
  fetch("/api/evento", { method: "POST", body: cuerpo, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(
    () => {},
  );
}

const vistas = new Set<string>();
/** Una vez por carga y por lugar. */
export function medirVista(desde: string) {
  if (vistas.has(desde)) return;
  vistas.add(desde);
  medir("encuesta_vista", { desde });
}
