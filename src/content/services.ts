import type { Respuestas } from "@/lib/boceto/estado";

/**
 * Los servicios, dichos como los pide la gente: por lo que tiene que pasar, no
 * por el nombre técnico. `tipo` es cómo se llama eso en la jerga, para quien
 * lo busca así (y para los buscadores).
 */
export type Service = {
  id: string;
  /** Completa «Quiero…». */
  name: string;
  tipo: string;
  what: string;
  /** Si hay un trabajo nuestro en línea que lo muestre. */
  real?: { label: string; href: string };
  /** Lo que la encuesta ya sabe si la abre desde acá. */
  datos: Respuestas;
  /** La frase que invita a la encuesta. */
  invita: string;
  /** Suma la lista de tareas para automatizar. */
  automation?: boolean;
};

export const services: Service[] = [
  {
    id: "landing",
    name: "que se entienda lo que vendo",
    tipo: "Landing page",
    what: "Una sola página que cuenta tu producto, contesta las dudas y termina en un botón. Si recién arrancás, capaz que con esto te alcanza.",
    real: { label: "Así explicamos BeClean", href: "/trabajos/beclean" },
    datos: { objetivo: "consultar" },
    invita: "Fijate cómo se contaría lo tuyo.",
  },
  {
    id: "catalogo",
    name: "que vean todo lo que tengo",
    tipo: "Sitio con catálogo propio",
    what: "Un catálogo que cargás vos, con filtros, una ficha para cada cosa y el WhatsApp ya escrito. Sirve para propiedades, autos, productos o lo que cambie seguido.",
    real: { label: "Así trabaja Mirande Aybar", href: "/trabajos/mirande-aybar" },
    datos: { objetivo: "trabajo" },
    invita: "Mirá tu catálogo antes de cargar nada.",
  },
  {
    id: "tienda",
    name: "que me compren",
    tipo: "Tienda online",
    what: "Tu tienda con tu cara, no la de una plantilla. El pago resuelto, el stock a mano y los pedidos en un solo lugar.",
    datos: { objetivo: "comprar" },
    invita: "Ponele tu nombre a la vidriera.",
  },
  {
    id: "institucional",
    name: "que me tomen en serio",
    tipo: "Sitio institucional",
    what: "La página que encuentra el que te googlea después de una recomendación. Quién sos, qué resolvés y cómo escribirte, en una pantalla.",
    datos: { objetivo: "trabajo" },
    invita: "Mirá tu nombre bien puesto.",
  },
  {
    id: "portfolio",
    name: "que se luzca mi trabajo",
    tipo: "Portfolio",
    what: "Pocas palabras y el trabajo a pantalla completa. Para fotógrafos, arquitectos, artistas y estudios.",
    datos: { rubro: "estudio", objetivo: "trabajo" },
    invita: "Probá cómo se ve tu obra en grande.",
  },
  {
    id: "automatizaciones",
    name: "dejar de contestar lo mismo",
    tipo: "Turnos y automatizaciones",
    what: "Turnos que se reservan solos, presupuestos que se arman solos y mensajes que llegan ordenados. No dejás WhatsApp: lo usás para lo importante. También lo sumamos a una web que ya tengas.",
    datos: { objetivo: "turno" },
    invita: "Mirá tu agenda funcionando.",
    automation: true,
  },
  {
    id: "marca",
    name: "empezar de cero, con marca y todo",
    tipo: "Marca y contenido",
    what: "El logo, los colores, los textos y el tono, cuando todavía no existe nada. Se cotiza aparte, para que veas cada cosa.",
    datos: {},
    invita: "Sin nombre también se puede empezar.",
  },
  {
    id: "mantenimiento",
    name: "que alguien la cuide",
    tipo: "Mantenimiento",
    what: "Cambios, copias de seguridad y control, mes a mes. Los hacemos nosotros y vos no tocás nada.",
    datos: { canal: "web" },
    invita: "¿Ya tenés una? Mirá cómo quedaría renovada.",
  },
];

/** Lo que más se repite, y qué armaríamos para no hacerlo más a mano. */
export const automations = [
  { pain: "Respondo las mismas preguntas todo el día", fix: "El sitio contesta al instante y a vos te llega solo lo que necesita una persona." },
  { pain: "Armo cada presupuesto a mano", fix: "Se calcula con tus reglas y tu lista de precios, y sale en PDF." },
  { pain: "Coordino turnos por WhatsApp", fix: "Eligen un horario libre, se bloquea en tu agenda y les llega el recordatorio." },
  { pain: "No sé qué está funcionando", fix: "Un resumen corto en tu correo, todos los lunes." },
] as const;
