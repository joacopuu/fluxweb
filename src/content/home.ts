/** Texto de la home que no pertenece a una lista propia. Ver COPY.md. */

export const stages = [
  {
    name: "Nos contás",
    body: "Qué vendés, a quién y qué te está frenando. Si ya armaste tu boceto, arrancamos por ahí.",
    get: "Un precio cerrado, con todo lo que incluye por escrito.",
  },
  {
    name: "La diseñamos",
    body: "Pantalla por pantalla, en celular y en escritorio, antes de programar.",
    get: "El diseño completo. Lo que aprobás es lo que se publica.",
  },
  {
    name: "La construimos",
    body: "Desde cero, con código propio y sin plantillas.",
    get: "Un enlace para verla avanzar cuando quieras.",
  },
  {
    name: "La publicamos",
    body: "Con el dominio a tu nombre, y seguimos al lado.",
    get: "Tu web en línea, y a quién escribirle.",
  },
] as const;

export const facts = [
  {
    fact: "El precio no se mueve.",
    note: "Se cierra antes de empezar. Si algo cambia en el camino, lo hablamos antes de tocarlo.",
  },
  {
    fact: "El dominio es tuyo.",
    note: "Queda a tu nombre desde el primer día. Si mañana seguís con otro equipo, te llevás todo.",
  },
  {
    fact: "Hablás con quien la hace.",
    note: "Sin intermediarios ni números de ticket.",
  },
] as const;

export const faq = [
  {
    q: "¿Cuánto cuesta?",
    a: "Depende de lo que tenga que hacer: una página sola no cuesta lo mismo que una tienda. Nos contás, te pasamos un precio cerrado con todo lo que incluye, y ese número no se mueve a mitad de camino. Si armaste el boceto, te lo podemos decir mucho mejor.",
  },
  {
    q: "¿Me sirve si recién arranco?",
    a: "Sí, y capaz que no necesitás una web entera. Una sola página que explique bien lo que hacés puede ser el primer paso, y crece cuando crece tu negocio. Si creemos que todavía no es momento, te lo decimos.",
  },
  {
    q: "¿Quedo atado a ustedes?",
    a: "No. El dominio está a tu nombre y usamos herramientas conocidas y documentadas, así que cualquier persona que programe puede seguirla. También podés cambiar vos los textos y las fotos donde tiene sentido.",
  },
  {
    q: "¿La web va a quedar igual que el boceto?",
    a: "Mejor. El boceto sirve para ponernos de acuerdo en el tono y en lo que tiene que lograr. El diseño final se hace a medida, con tus fotos, tus textos y tu marca, y lo aprobás antes de que programemos.",
  },
  {
    q: "¿Qué necesito tener listo?",
    a: "Con saber qué vendés y a quién, alcanza. Si tenés logo, fotos y textos, los usamos. Si no, los hacemos y lo cotizamos aparte, para que veas cada cosa.",
  },
  {
    q: "Ya tengo una web. ¿La pueden mejorar?",
    a: "Sí. A veces hay que hacerla de nuevo y a veces alcanza con conectar el formulario con tu WhatsApp, tu planilla o tu agenda. Miramos qué funciona y te decimos cuál es tu caso.",
  },
  {
    q: "¿Hay trabajos que no toman?",
    a: "Si buscás a alguien que publique en tus redes todos los días, o la web más barata posible, no somos la mejor opción. Preferimos decírtelo antes de empezar.",
  },
] as const;
