import {
  canales,
  ordenRubros,
  rubros,
  textoCaracter,
  type CanalId,
  type Objetivo,
  type ObjetivoId,
  type Rubro,
  type RubroId,
} from "@/content/rubros";
import { caracteres, paletas, type Caracter, type Paleta, type RubroConEscena } from "./paletas";

/** Lo que la persona contestó. Es todo lo que hace falta para dibujar su web. */
export type Respuestas = {
  rubro?: RubroId;
  /** Texto libre de «otra cosa». */
  otra?: string;
  /** `""` quiere decir «todavía no tiene nombre». */
  nombre?: string;
  objetivo?: ObjetivoId;
  caracter?: Caracter;
  canal?: CanalId;
};

export const LARGO_NOMBRE = 48;
export const LARGO_OTRA = 48;

/** Una línea, sin espacios repetidos ni caracteres de control. */
export function limpiar(texto: string, largo: number) {
  return texto
    // Caracteres de control, invisibles y separadores raros.
    .replace(/[\p{C}\p{Zl}\p{Zp}]/gu, " ")
    .replace(/\s+/g, " ")
    .slice(0, largo)
    .trim();
}

/* ── otra cosa ───────────────────────────────────────────────── */

/** Palabras que reconocemos en «otra cosa», para partir de un rubro cercano. */
const parecidos: [RubroConEscena, RegExp][] = [
  [
    "turnos",
    /peluquer|barber|est[eé]tica|spa\b|masaj|u[ñn]as|manicur|gimnas|yoga|pilates|cancha|p[aá]del|f[uú]tbol|taller mec|mec[aá]nic|lavadero|veterinar|tatua|maquilla|entrenador|sal[oó]n de|clases|academia|escuela|instituto|profe/i,
  ],
  [
    "profesional",
    /psic|m[eé]dic|odont|dentist|abogad|contador|contable|escriban|nutri|kinesi|arquitect|ingenier|consult|coach|terap|fonoaud|notar|asesor|seguros|cl[ií]nica|jur[ií]dic/i,
  ],
  [
    "comercio",
    /ferreter|almac[eé]n|panader|pasteler|verduler|carnicer|kiosc|librer|farmac|restaur|restó|resto|bar\b|caf[eé]|cafeter|cervecer|pizzer|parrilla|heladeri|vinoteca|diet[eé]tica|jugueter|[oó]ptica|florer|vivero|local|negocio|tienda|bazar|mueble|corral[oó]n|supermerc|hotel|caba[ñn]as|hoster|hostel|comida|viandas|catering|rotiser/i,
  ],
  ["inmobiliaria", /inmobil|propiedad|alquiler|desarroll(o|adora)|constructor|loteo|bienes ra/i],
  [
    "estudio",
    /fot[oó]gr|dise[ñn]|artist|arte\b|banda|m[uú]sic|dj\b|film|audiovis|video|ilustr|portfolio|estudio|productora|teatro|danza|cine|podcast|escrit|poes/i,
  ],
  [
    "marca",
    /marca|ropa|indument|cer[aá]mic|joy|acces|zapat|calzado|cartera|deco|cosm[eé]t|vela|jab[oó]n|textil|lencer|artesan|bijou/i,
  ],
  ["producto", /producto|invento|app\b|aplicaci|curso|libro|suplement|bebida|vino|gin\b|cerveza|yerba|aceite|miel|salsa|software/i],
];

const ARTICULO = /^(un|una|unos|unas|el|la|los|las|mi|mis)\s+/i;

const mayuscula = (t: string) => t.charAt(0).toLocaleUpperCase("es-AR") + t.slice(1);

function rubroLibre(texto: string | undefined): { rubro: Rubro; escena: RubroConEscena } {
  const otra = limpiar(texto ?? "", LARGO_OTRA);
  const escena = parecidos.find(([, re]) => re.test(otra))?.[0] ?? "estudio";
  const base = rubros[escena];
  const sinArticulo = otra.replace(ARTICULO, "");
  const que = sinArticulo ? mayuscula(sinArticulo) : "Tu proyecto";
  const reconocida = parecidos.some(([, re]) => re.test(otra));
  return {
    escena,
    rubro: {
      ...base,
      id: "otra",
      tengo: otra || "otra cosa",
      que,
      sinNombre: sinArticulo ? que : "Tu proyecto",
      ejemploNombre: "El nombre de lo tuyo",
      // El trabajo parecido y las respuestas a medida son de un rubro puntual:
      // acá solo se usan si lo reconocimos.
      caso: undefined,
      respuestas: reconocida ? base.respuestas : undefined,
      ...(reconocida ? {} : libre),
    },
  };
}

/** Textos para lo que no reconocemos: hablan de cualquier proyecto sin inventarle nada. */
const libre: Pick<Rubro, "linea" | "menu" | "piezas" | "dicho" | "objetivos" | "quien" | "preguntas"> = {
  linea: {
    sobria: "Qué es, para quién y cómo sumarte.",
    calida: "Pasá y mirá en qué andamos.",
    atrevida: "Esto no lo viste en ningún lado.",
    exclusiva: "Hecho con tiempo, para quien lo sabe mirar.",
  },
  menu: ["Qué hacemos", "Quiénes somos", "Contacto"],
  piezas: {
    titulo: "Para empezar a mirar",
    lista: [
      { nombre: "Lo principal", detalle: "Eso por lo que te buscan" },
      { nombre: "Paso a paso", detalle: "Cómo es, contado simple" },
      { nombre: "Lo que viene", detalle: "Lo próximo, siempre al día" },
    ],
  },
  dicho: "Cuando algo es distinto, hay que verlo para entenderlo.",
  objetivos: [
    {
      id: "consultar",
      quiero: "me escriban",
      boton: "Escribinos",
      bloque: {
        tipo: "mensaje",
        titulo: "Ya tenés medio mensaje escrito",
        mensaje: "Hola, vi lo que hacen y me dio curiosidad. ¿Me cuentan cómo es?",
      },
      partes: "Una página que explica lo tuyo en una pantalla y un mensaje ya empezado para el que se interesa.",
    },
    {
      id: "trabajo",
      quiero: "entiendan qué hago",
      boton: "Ver qué hacemos",
      bloque: {
        tipo: "indice",
        titulo: "En pocas palabras",
        lista: [
          ["Qué es", "En una frase, sin rodeos"],
          ["Para quién", "Para que sepas si es lo tuyo"],
          ["Cómo funciona", "De principio a fin"],
          ["Cómo sumarte", "Con un solo toque"],
        ],
      },
      partes: "Un recorrido corto que cuenta qué es, para quién y por qué vale la pena, con imágenes propias.",
    },
    {
      id: "comprar",
      quiero: "compren o se anoten",
      boton: "Quiero sumarme",
      bloque: {
        tipo: "pasos",
        titulo: "Cómo se hace",
        pasos: ["Elegís cómo participar", "Dejás tus datos", "Te confirmamos enseguida"],
      },
      partes: "Una página que convence, un formulario corto y la lista de anotados ordenada de tu lado.",
    },
    {
      id: "encontrar",
      quiero: "vengan",
      boton: "Cómo llegar",
      bloque: { tipo: "mapa", titulo: "Dónde es", texto: "Fijate el próximo encuentro antes de salir." },
      partes: "Dónde, cuándo y qué esperar, para que el que se entera tenga todo en una sola pantalla.",
    },
  ],
  quien: {
    titulo: "Quiénes somos",
    texto: "Gente que empezó esto por gusto y se lo tomó en serio.",
  },
  preguntas: [
    ["¿Cómo empiezo?", "Escribinos. Te contamos todo y vos decidís."],
    ["¿Es para mí?", "Si llegaste hasta acá, probablemente sí."],
    ["¿Dónde los encuentro?", "Acá mismo, y en el mensaje de abajo."],
  ],
};

/* ── de las respuestas al boceto ─────────────────────────────── */

export type Boceto = {
  respuestas: Respuestas;
  rubro: Rubro;
  escena: RubroConEscena;
  caracter: Caracter;
  paleta: Paleta;
  /** El objeto va recortado y apoyado sobre el color de la página. */
  recortada: boolean;
  objetivo: Objetivo;
  canal: CanalId | null;
  /** Lo que se lee como marca, haya nombre o no. */
  nombre: string;
  tieneNombre: boolean;
};

export function armarBoceto(r: Respuestas): Boceto {
  const { rubro, escena } =
    r.rubro === "otra"
      ? rubroLibre(r.otra)
      : { rubro: rubros[r.rubro ?? "producto"], escena: (r.rubro ?? "producto") as RubroConEscena };
  const caracter = r.caracter ?? "sobria";
  const nombre = limpiar(r.nombre ?? "", LARGO_NOMBRE);
  return {
    respuestas: r,
    rubro,
    escena,
    caracter,
    paleta: paletas[escena][caracter],
    recortada: caracter === "atrevida" && escena !== "inmobiliaria" && escena !== "comercio",
    objetivo: rubro.objetivos.find((o) => o.id === r.objetivo) ?? rubro.objetivos[0],
    canal: r.canal ?? null,
    nombre: nombre || rubro.sinNombre,
    tieneNombre: nombre.length > 0,
  };
}

export function respuestaCanal(b: Boceto, canal: CanalId) {
  return b.rubro.respuestas?.[canal] ?? canales.find((c) => c.id === canal)!.respuesta;
}

export function completa(r: Respuestas) {
  return Boolean(r.rubro && r.nombre !== undefined && r.objetivo && r.caracter && r.canal);
}

export type Paso = "rubro" | "nombre" | "objetivo" | "caracter" | "canal" | "final";
export const pasos: Paso[] = ["rubro", "nombre", "objetivo", "caracter", "canal", "final"];

/** El primer paso que falta contestar. */
export function pasoPendiente(r: Respuestas): Paso {
  if (!r.rubro || (r.rubro === "otra" && !r.otra)) return "rubro";
  if (r.nombre === undefined) return "nombre";
  if (!r.objetivo) return "objetivo";
  if (!r.caracter) return "caracter";
  if (!r.canal) return "canal";
  return "final";
}

/* ── la frase ────────────────────────────────────────────────── */

/** Cierra una oración sin duplicar el punto de «Cía.». */
export const punto = (t: string) => (/[.!?…]$/.test(t) ? t : `${t}.`);

/** «Tengo una inmobiliaria», o algo que suene bien con lo que haya escrito. */
export function fraseTengo(r: Respuestas) {
  if (r.rubro !== "otra") return `Tengo ${rubros[r.rubro ?? "producto"].tengo}`;
  const otra = limpiar(r.otra ?? "", LARGO_OTRA);
  if (!otra) return "Tengo un proyecto";
  return ARTICULO.test(otra) ? `Tengo ${otra.charAt(0).toLocaleLowerCase("es-AR")}${otra.slice(1)}` : `Lo mío: ${otra}`;
}

/** El mensaje de WhatsApp: las mismas palabras que la persona fue eligiendo. */
export function mensajeBoceto(r: Respuestas, enlace: string) {
  const b = armarBoceto(r);
  const partes = ["Hola FluxWeb, armé el boceto de mi web en su sitio."];
  partes.push(
    b.tieneNombre
      ? punto(`${fraseTengo(r)} y se llama ${b.nombre}`)
      : punto(`${fraseTengo(r)} y todavía no tiene nombre`),
  );
  const quiero = r.objetivo ? `Quiero que ${b.objetivo.quiero}` : "";
  const gusta = r.caracter ? `me gusta ${textoCaracter[r.caracter].gusta}` : "";
  if (quiero && gusta) partes.push(`${quiero} y ${gusta}.`);
  else if (quiero) partes.push(`${quiero}.`);
  else if (gusta) partes.push(`${mayuscula(gusta)}.`);
  const canal = canales.find((c) => c.id === r.canal);
  if (canal) partes.push(`Hoy me encuentran ${canal.frase}.`);
  partes.push(`Este es mi boceto: ${enlace}`);
  return partes.join(" ");
}

/** Lo que le decimos al final: qué armaríamos, con qué partes y por qué le sirve. */
export function propuesta(b: Boceto) {
  return {
    partes: b.objetivo.partes,
    porque: b.canal ? respuestaCanal(b, b.canal) : null,
    caso: b.rubro.caso ?? null,
  };
}

/* ── el enlace ───────────────────────────────────────────────── */

const claves = { r: "rubro", o: "otra", n: "nombre", q: "objetivo", c: "caracter", d: "canal" } as const;

// Además de lo de siempre, los caracteres que WhatsApp suele dejar afuera del
// enlace cuando quedan al final.
const codificar = (t: string) =>
  encodeURIComponent(t).replace(/[!'()*.~_]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

/** Las respuestas como fragmento de URL. No pasa por el servidor. */
export function aFragmento(r: Respuestas) {
  const out: string[] = [];
  for (const [k, campo] of Object.entries(claves)) {
    const v = r[campo];
    if (v === undefined) continue;
    if (campo === "otra" && r.rubro !== "otra") continue;
    out.push(`${k}=${codificar(String(v))}`);
  }
  return out.join("&");
}

/** Lee un fragmento ajeno: ignora lo que no conoce y nunca falla. */
export function deFragmento(fragmento: string): Respuestas {
  const r: Respuestas = {};
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(fragmento.replace(/^#/, "").replace(/\+/g, "%2B"));
  } catch {
    return r;
  }
  return validar({
    rubro: params.get("r") ?? undefined,
    otra: params.get("o") ?? undefined,
    nombre: params.get("n") ?? undefined,
    objetivo: params.get("q") ?? undefined,
    caracter: params.get("c") ?? undefined,
    canal: params.get("d") ?? undefined,
  });
}

/** Deja solo valores conocidos. Sirve para el enlace y para lo guardado. */
export function validar(x: Partial<Record<keyof Respuestas, unknown>> | null | undefined): Respuestas {
  const r: Respuestas = {};
  if (!x || typeof x !== "object") return r;
  if (ordenRubros.includes(x.rubro as RubroId)) r.rubro = x.rubro as RubroId;
  if (r.rubro === "otra" && typeof x.otra === "string") r.otra = limpiar(x.otra, LARGO_OTRA);
  if (typeof x.nombre === "string") r.nombre = limpiar(x.nombre, LARGO_NOMBRE);
  if (["comprar", "turno", "consultar", "trabajo", "encontrar"].includes(x.objetivo as string))
    r.objetivo = x.objetivo as ObjetivoId;
  if (caracteres.includes(x.caracter as Caracter)) r.caracter = x.caracter as Caracter;
  if (canales.some((c) => c.id === x.canal)) r.canal = x.canal as CanalId;
  return r;
}
