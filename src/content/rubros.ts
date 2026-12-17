import type { Caracter, RubroConEscena } from "@/lib/boceto/paletas";

/**
 * Todo lo que dice un boceto. El texto de adentro es de muestra: creíble, sin
 * reseñas, sin cifras y sin precios inventados. Le habla al cliente de quien
 * está armando la web, no a quien la arma.
 *
 * Para sumar un rubro: un objeto acá, sus paletas en `lib/boceto/paletas.ts`
 * y su escena en `scripts/arte/escenas.glsl`.
 */

export type RubroId = RubroConEscena | "otra";
export type ObjetivoId = "comprar" | "turno" | "consultar" | "trabajo" | "encontrar";
export type CanalId = "instagram" | "portales" | "recomendacion" | "web" | "ninguno";

/** Qué sección resuelve cada objetivo dentro del boceto. */
export type Bloque =
  | { tipo: "pasos"; titulo: string; pasos: [string, string, string] }
  | { tipo: "turnos"; titulo: string; servicios: [string, string, string] }
  | { tipo: "mensaje"; titulo: string; mensaje: string }
  | { tipo: "indice"; titulo: string; lista: [string, string][] }
  | { tipo: "mapa"; titulo: string; texto: string };

export type Objetivo = {
  id: ObjetivoId;
  /** Respuesta en la encuesta: completa «Quiero que…». También va al WhatsApp. */
  quiero: string;
  /** Texto del botón principal del boceto. */
  boton: string;
  bloque: Bloque;
  /** Con qué partes lo armaríamos. Sale en el final, escrito para su caso. */
  partes: string;
};

export type Pieza = { nombre: string; detalle: string };

export type Rubro = {
  id: RubroId;
  /** La palabra que se toca en la frase: completa «Tengo…». */
  tengo: string;
  /** Qué es, dicho en el boceto. */
  que: string;
  /** Titular cuando todavía no hay nombre. */
  sinNombre: string;
  ejemploNombre: string;
  linea: Record<Caracter, string>;
  menu: [string, string, string];
  piezas: { titulo: string; lista: [Pieza, Pieza, Pieza] };
  dicho: string;
  objetivos: Objetivo[];
  /** Bloque que suma quien llega por recomendación. */
  quien: { titulo: string; texto: string };
  /** Bloque que suma quien ya tiene web. */
  preguntas: [string, string][];
  /** Respuestas propias a «¿dónde te encuentran hoy?». El resto usa la general. */
  respuestas?: Partial<Record<CanalId, string>>;
  /** Un trabajo nuestro parecido, solo si lo hay de verdad. */
  caso?: { nombre: string; href: string; porque: string };
};

export const rubros: Record<Exclude<RubroId, "otra">, Rubro> = {
  inmobiliaria: {
    id: "inmobiliaria",
    tengo: "una inmobiliaria",
    que: "Inmobiliaria",
    sinNombre: "Tu inmobiliaria",
    ejemploNombre: "Sierras Propiedades",
    linea: {
      sobria: "Casas, departamentos y lotes, contados sin vueltas.",
      calida: "Te acompañamos hasta que encuentres dónde quedarte.",
      atrevida: "Mudate de una vez.",
      exclusiva: "Pocas propiedades, elegidas una por una.",
    },
    menu: ["Propiedades", "Vender", "Contacto"],
    piezas: {
      titulo: "Propiedades para ver",
      lista: [
        { nombre: "Cabaña entre árboles", detalle: "Dos dormitorios, techo a dos aguas" },
        { nombre: "Departamento al frente", detalle: "Dos ambientes con balcón" },
        { nombre: "Lote con vista", detalle: "Listo para escriturar" },
      ],
    },
    dicho: "Antes de mostrarte una casa, te preguntamos cómo vivís.",
    objetivos: [
      {
        id: "consultar",
        quiero: "me consulten directo",
        boton: "Consultar",
        bloque: {
          tipo: "mensaje",
          titulo: "Cada propiedad ya sabe qué preguntar",
          mensaje: "Hola, quiero saber más de la cabaña entre árboles. ¿Se puede visitar?",
        },
        partes: "Un catálogo que cargás vos, una ficha por propiedad y el WhatsApp ya escrito en cada una.",
      },
      {
        id: "trabajo",
        quiero: "vean todas las propiedades",
        boton: "Ver propiedades",
        bloque: {
          tipo: "indice",
          titulo: "Buscá por lo que necesitás",
          lista: [
            ["Casas", "Con patio, con pileta, para entrar ya"],
            ["Departamentos", "De uno, dos y tres ambientes"],
            ["Lotes", "En barrio abierto o cerrado"],
            ["Alquileres", "Con contrato claro desde el primer día"],
          ],
        },
        partes: "Un buscador con filtros, fichas con galería y un panel para subir o bajar propiedades vos.",
      },
      {
        id: "turno",
        quiero: "pidan una visita",
        boton: "Pedir una visita",
        bloque: {
          tipo: "turnos",
          titulo: "Elegí cuándo venir a verla",
          servicios: ["Visita", "Tasación", "Llamada"],
        },
        partes: "Fichas con galería y una agenda para que la visita quede pedida sin ir y venir con mensajes.",
      },
    ],
    quien: {
      titulo: "Quién te abre la puerta",
      texto: "La misma persona te muestra la propiedad, te contesta el teléfono y te acompaña a firmar.",
    },
    preguntas: [
      ["¿Cobran por tasar?", "No. Vamos, la vemos y te decimos cuánto vale hoy."],
      ["¿Puedo publicar con ustedes y con otra?", "Sí, aunque con una sola la propiedad se cuida más."],
      ["¿Me ayudan con los papeles?", "Sí, desde la reserva hasta la escritura."],
    ],
    respuestas: {
      portales:
        "Ahí sos una más entre cien. Acá sos la única. Cargás vos las propiedades y cada ficha te manda el WhatsApp ya escrito.",
    },
    caso: {
      nombre: "Mirande Aybar",
      href: "/trabajos/mirande-aybar",
      porque: "También vivían en los portales. Hoy tienen su propio catálogo, y lo actualizan ellos.",
    },
  },

  producto: {
    id: "producto",
    tengo: "un producto nuevo",
    que: "Producto",
    sinNombre: "Tu producto",
    ejemploNombre: "Brisa",
    linea: {
      sobria: "Hace una sola cosa, y la hace bien.",
      calida: "Hecho de a poco, para usar todos los días.",
      atrevida: "Probalo una vez. Después hablamos.",
      exclusiva: "Lo importante está adentro.",
    },
    menu: ["Qué hace", "Cómo se usa", "Pedirlo"],
    piezas: {
      titulo: "Miralo de cerca",
      lista: [
        { nombre: "El original", detalle: "Para todos los días" },
        { nombre: "El concentrado", detalle: "Ocupa menos, rinde más" },
        { nombre: "La caja", detalle: "Para probar todo junto" },
      ],
    },
    dicho: "Primero se entiende. Después se quiere.",
    objetivos: [
      {
        id: "comprar",
        quiero: "lo compren",
        boton: "Lo quiero",
        bloque: {
          tipo: "pasos",
          titulo: "Pedirlo es esto",
          pasos: ["Elegís cuál va con vos", "Pagás como te quede cómodo", "Te llega a tu casa"],
        },
        partes: "Una página que cuenta qué hace, lo muestra funcionando y termina en un botón para pedirlo.",
      },
      {
        id: "consultar",
        quiero: "me pregunten antes de comprar",
        boton: "Preguntar",
        bloque: {
          tipo: "mensaje",
          titulo: "Si tenés una duda, ya está escrita",
          mensaje: "Hola, vi el concentrado y quiero saber cuánto rinde. ¿Me cuentan?",
        },
        partes: "El producto explicado paso a paso, las dudas de siempre contestadas y el WhatsApp ya escrito.",
      },
      {
        id: "encontrar",
        quiero: "sepan dónde conseguirlo",
        boton: "Dónde se consigue",
        bloque: {
          tipo: "mapa",
          titulo: "Lo encontrás cerca",
          texto: "Buscá el punto de venta que te queda de paso.",
        },
        partes: "El producto contado en una página y un mapa con los puntos de venta, fácil de actualizar.",
      },
    ],
    quien: {
      titulo: "Quién está detrás",
      texto: "Empezó como una solución para nosotros. La hicimos tantas veces que terminó siendo un producto.",
    },
    preguntas: [
      ["¿Cómo se usa?", "Viene con las indicaciones y lo mostramos en un video corto."],
      ["¿Y si no me sirve?", "Nos escribís y lo resolvemos con vos."],
      ["¿Venden por mayor?", "Sí. Escribinos y te pasamos las condiciones."],
    ],
    respuestas: {
      instagram: "Instagram muestra. Esta página explica, convence y termina en un botón para pedirlo.",
    },
    caso: {
      nombre: "BeClean",
      href: "/trabajos/beclean",
      porque: "Un producto técnico que había que entender en 30 segundos. Lo mostramos funcionando.",
    },
  },

  marca: {
    id: "marca",
    tengo: "una marca",
    que: "Marca",
    sinNombre: "Tu marca",
    ejemploNombre: "Siesta",
    linea: {
      sobria: "Pocas piezas, bien pensadas.",
      calida: "Cosas lindas para usar, no para guardar.",
      atrevida: "Si combina con todo, no es nuestro.",
      exclusiva: "Hecho despacio, para que dure.",
    },
    menu: ["Colección", "La marca", "Comprar"],
    piezas: {
      titulo: "La colección",
      lista: [
        { nombre: "Alba", detalle: "La pieza con la que empezó todo" },
        { nombre: "Siesta", detalle: "En dos colores" },
        { nombre: "Ronda", detalle: "Un juego de cuatro" },
      ],
    },
    dicho: "No hacemos muchas cosas. Hacemos las que nos gustaría tener.",
    objetivos: [
      {
        id: "comprar",
        quiero: "compren la colección",
        boton: "Comprar",
        bloque: {
          tipo: "pasos",
          titulo: "Cómo te llega",
          pasos: ["Elegís la pieza y el color", "Pagás con lo que uses siempre", "Sale envuelta y con una nota"],
        },
        partes: "Una tienda con tu identidad, fotos grandes, el pago resuelto y el stock que manejás vos.",
      },
      {
        id: "trabajo",
        quiero: "conozcan la marca",
        boton: "Ver la colección",
        bloque: {
          tipo: "indice",
          titulo: "Cómo se hace",
          lista: [
            ["La idea", "Un dibujo en un cuaderno"],
            ["El material", "Elegido a mano, cerca de casa"],
            ["La prueba", "La usamos nosotros primero"],
            ["La pieza", "Firmada y lista"],
          ],
        },
        partes: "Un sitio que cuenta la marca de punta a punta, con la colección como protagonista.",
      },
      {
        id: "consultar",
        quiero: "me escriban para pedir",
        boton: "Escribinos",
        bloque: {
          tipo: "mensaje",
          titulo: "Pedila con un mensaje",
          mensaje: "Hola, me gustó Siesta en verde. ¿La tienen para esta semana?",
        },
        partes: "Un catálogo que se parece a tu marca y un botón por pieza, con el pedido ya escrito.",
      },
      {
        id: "encontrar",
        quiero: "vengan al local",
        boton: "Visitar el local",
        bloque: {
          tipo: "mapa",
          titulo: "Vení a verla de cerca",
          texto: "De martes a sábados. Se puede tocar todo.",
        },
        partes: "La colección a la vista, cómo llegar, los horarios y qué hay de nuevo en el local.",
      },
    ],
    quien: {
      titulo: "Quién la hace",
      texto: "Una persona, un taller y muchas pruebas. Cuando algo no nos convence, no sale.",
    },
    preguntas: [
      ["¿Hacen envíos?", "Sí, a todo el país."],
      ["¿Puedo pedir otro color?", "A veces sí. Preguntanos y te decimos."],
      ["¿Hacen cambios?", "Sí. Nos escribís y lo arreglamos."],
    ],
    respuestas: {
      instagram: "Instagram muestra. Tu web vende mientras dormís, y no te la cambia un algoritmo.",
      portales: "Ahí tu marca se ve igual que todas. Acá se ve como la pensaste.",
    },
  },

  comercio: {
    id: "comercio",
    tengo: "un comercio",
    que: "Comercio",
    sinNombre: "Tu comercio",
    ejemploNombre: "Almacén Ñandú",
    linea: {
      sobria: "Lo de todos los días, bien elegido.",
      calida: "Pasá, que algo te vas a llevar.",
      atrevida: "Entrás por una cosa. Salís con tres.",
      exclusiva: "Una vidriera para mirar con tiempo.",
    },
    menu: ["Qué hay", "Pedidos", "Cómo llegar"],
    piezas: {
      titulo: "Esta semana",
      lista: [
        { nombre: "Recién llegado", detalle: "Entró hoy a la mañana" },
        { nombre: "Lo que más se llevan", detalle: "Siempre repuesto" },
        { nombre: "Para regalar", detalle: "Lo armamos y lo envolvemos" },
      ],
    },
    dicho: "Te conocemos por lo que llevás siempre.",
    objetivos: [
      {
        id: "encontrar",
        quiero: "vengan al local",
        boton: "Cómo llegar",
        bloque: {
          tipo: "mapa",
          titulo: "Estamos a la vuelta",
          texto: "De lunes a sábados, mañana y tarde.",
        },
        partes: "Horarios siempre al día, cómo llegar con un toque y lo nuevo de la semana en la portada.",
      },
      {
        id: "comprar",
        quiero: "me hagan pedidos",
        boton: "Hacer un pedido",
        bloque: {
          tipo: "pasos",
          titulo: "Tu pedido, sin hacer fila",
          pasos: ["Marcás lo que necesitás", "Te confirmamos que está", "Lo pasás a buscar o te lo llevamos"],
        },
        partes: "Un catálogo simple y pedidos que te llegan ordenados, con nombre, lista y forma de entrega.",
      },
      {
        id: "consultar",
        quiero: "me pregunten si hay",
        boton: "Preguntar si hay",
        bloque: {
          tipo: "mensaje",
          titulo: "Preguntá antes de venir",
          mensaje: "Hola, ¿les queda de lo que entró hoy? Paso a la tarde.",
        },
        partes: "Lo que vendés a la vista y un botón en cada cosa, con la pregunta ya escrita.",
      },
    ],
    quien: {
      titulo: "Quién atiende",
      texto: "Los de siempre, del otro lado del mostrador. Si no lo tenemos, te decimos dónde está.",
    },
    preguntas: [
      ["¿Abren los feriados?", "Algunos. Lo avisamos acá arriba unos días antes."],
      ["¿Hacen envíos?", "En la zona, sí."],
      ["¿Puedo encargar algo?", "Sí. Escribinos y te lo conseguimos."],
    ],
    respuestas: {
      recomendacion: "Te recomiendan y lo primero que hacen es buscar a qué hora abrís. Que lo encuentren acá.",
      ninguno: "Pasan por la puerta y no te encuentran en el teléfono. Esta página también atiende cuando cerrás.",
    },
  },

  profesional: {
    id: "profesional",
    tengo: "un consultorio o estudio",
    que: "Consultorio",
    sinNombre: "Tu nombre",
    ejemploNombre: "Lic. Ana Muñoz",
    linea: {
      sobria: "Atención clara, de principio a fin.",
      calida: "Contame qué te pasa y lo vemos con calma.",
      atrevida: "Lo difícil, explicado fácil.",
      exclusiva: "Pocos casos por vez, atención completa.",
    },
    menu: ["Cómo trabajo", "Sobre mí", "Turnos"],
    piezas: {
      titulo: "En qué te puedo ayudar",
      lista: [
        { nombre: "Primera consulta", detalle: "Para entender bien tu caso" },
        { nombre: "Seguimiento", detalle: "Con un plan que vas a poder leer" },
        { nombre: "A distancia", detalle: "Por videollamada, desde donde estés" },
      ],
    },
    dicho: "Primero te escucho. Después te digo qué haría yo.",
    objetivos: [
      {
        id: "turno",
        quiero: "pidan turno",
        boton: "Pedir turno",
        bloque: {
          tipo: "turnos",
          titulo: "Elegí tu horario",
          servicios: ["Primera consulta", "Seguimiento", "Videollamada"],
        },
        partes: "Quién sos, en qué ayudás y una agenda donde el turno se pide sin llamar ni esperar respuesta.",
      },
      {
        id: "consultar",
        quiero: "me consulten",
        boton: "Hacer una consulta",
        bloque: {
          tipo: "mensaje",
          titulo: "Empezá por contarme",
          mensaje: "Hola, me pasaron tu contacto. Quiero consultarte por un tema y no sé por dónde empezar.",
        },
        partes: "Una página sobria con tu recorrido, lo que resolvés y un mensaje ya empezado para el que duda.",
      },
      {
        id: "trabajo",
        quiero: "sepan quién soy",
        boton: "Conocerme",
        bloque: {
          tipo: "indice",
          titulo: "Cómo trabajo",
          lista: [
            ["Te escucho", "Sin apuro y sin palabras raras"],
            ["Lo estudio", "Antes de darte una respuesta"],
            ["Te lo explico", "Por escrito, para que lo releas"],
            ["Te acompaño", "Hasta que esté resuelto"],
          ],
        },
        partes: "Tu nombre bien puesto, tu formación, cómo trabajás y qué esperar de la primera consulta.",
      },
      {
        id: "encontrar",
        quiero: "me encuentren fácil",
        boton: "Dónde atiendo",
        bloque: {
          tipo: "mapa",
          titulo: "Dónde atiendo",
          texto: "Con turno previo. También por videollamada.",
        },
        partes: "Lo que busca quien te googlea: quién sos, dónde atendés, qué días y cómo pedir turno.",
      },
    ],
    quien: {
      titulo: "Sobre mí",
      texto: "Me formé para esto y lo sigo estudiando. Trato a cada persona como me gustaría que traten a la mía.",
    },
    preguntas: [
      ["¿Cómo es la primera consulta?", "Charlamos, te hago preguntas y salís sabiendo cómo sigue."],
      ["¿Atendés a distancia?", "Sí, por videollamada."],
      ["¿Puedo cambiar el turno?", "Sí, avisándome con tiempo."],
    ],
  },

  estudio: {
    id: "estudio",
    tengo: "un trabajo creativo",
    que: "Portfolio",
    sinNombre: "Tu estudio",
    ejemploNombre: "Estudio Ocre",
    linea: {
      sobria: "Ideas claras, bien terminadas.",
      calida: "Nos gusta trabajar con gente que hace cosas.",
      atrevida: "Lo raro también se puede hacer bien.",
      exclusiva: "Menos proyectos, más tiempo en cada uno.",
    },
    menu: ["Trabajos", "Estudio", "Contacto"],
    piezas: {
      titulo: "Trabajos elegidos",
      lista: [
        { nombre: "Ventana", detalle: "Dirección de arte" },
        { nombre: "Equilibrio", detalle: "Identidad" },
        { nombre: "Órbita", detalle: "Obra propia" },
      ],
    },
    dicho: "El trabajo habla. Nosotros le bajamos el ruido alrededor.",
    objetivos: [
      {
        id: "trabajo",
        quiero: "vean mi trabajo",
        boton: "Ver trabajos",
        bloque: {
          tipo: "indice",
          titulo: "Todo lo demás",
          lista: [
            ["Ventana", "Dirección de arte"],
            ["Equilibrio", "Identidad"],
            ["Órbita", "Obra propia"],
            ["Mesa larga", "Instalación"],
          ],
        },
        partes: "Los trabajos a pantalla completa, cada uno con su historia, y un índice para encontrarlos rápido.",
      },
      {
        id: "consultar",
        quiero: "me contraten",
        boton: "Contame tu proyecto",
        bloque: {
          tipo: "mensaje",
          titulo: "¿Tenés algo en mente?",
          mensaje: "Hola, vi Equilibrio y quiero algo con ese espíritu para mi proyecto.",
        },
        partes: "Un portfolio que muestra poco y bien, y un camino corto entre ver un trabajo y escribirte.",
      },
      {
        id: "comprar",
        quiero: "compren mi obra",
        boton: "Ver disponibles",
        bloque: {
          tipo: "pasos",
          titulo: "Llevarte una",
          pasos: ["Elegís la obra", "Te mando más fotos y medidas", "Viaja embalada y firmada"],
        },
        partes: "Tu obra en una galería limpia, con lo disponible siempre al día y la compra resuelta.",
      },
    ],
    quien: {
      titulo: "El estudio",
      texto: "Trabajamos de a un proyecto por vez. El que te contesta el mail es el mismo que lo hace.",
    },
    preguntas: [
      ["¿Toman proyectos chicos?", "Sí, si la idea nos entusiasma."],
      ["¿Cómo empezamos?", "Nos contás qué tenés en la cabeza y te decimos cómo lo haríamos."],
      ["¿Trabajan a distancia?", "Sí, con gente de cualquier lugar."],
    ],
    respuestas: {
      instagram: "En Instagram tu trabajo mide tres centímetros y compite con todo. Acá ocupa la pantalla entera.",
      portales: "Ahí tu trabajo está en la vidriera de otro. Acá la vidriera es tuya.",
    },
  },

  turnos: {
    id: "turnos",
    tengo: "turnos que ordenar",
    que: "Turnos",
    sinNombre: "Tu negocio",
    ejemploNombre: "Corte Norte",
    linea: {
      sobria: "Elegís día y hora. Listo.",
      calida: "Te esperamos, sin que esperes.",
      atrevida: "Sacá turno sin llamar a nadie.",
      exclusiva: "Tu hora, reservada.",
    },
    menu: ["Servicios", "Reservar", "Dónde"],
    piezas: {
      titulo: "Elegí qué necesitás",
      lista: [
        { nombre: "Un turno", detalle: "Con quien vos quieras" },
        { nombre: "Turno doble", detalle: "Para venir de a dos" },
        { nombre: "Turno fijo", detalle: "El mismo día, todas las semanas" },
      ],
    },
    dicho: "El mejor horario es el que te queda bien a vos.",
    objetivos: [
      {
        id: "turno",
        quiero: "reserven solos",
        boton: "Reservar",
        bloque: {
          tipo: "turnos",
          titulo: "Estos son los lugares libres",
          servicios: ["Un turno", "Turno doble", "Turno fijo"],
        },
        partes: "Una agenda que muestra lo que queda libre, confirma sola y manda el recordatorio por vos.",
      },
      {
        id: "consultar",
        quiero: "el pedido me llegue ordenado",
        boton: "Pedir por WhatsApp",
        bloque: {
          tipo: "mensaje",
          titulo: "Todo en un solo mensaje",
          mensaje: "Hola, quiero un turno doble para el jueves a la tarde. Somos dos.",
        },
        partes: "Servicios claros y un WhatsApp que te llega completo: qué quiere, qué día y a nombre de quién.",
      },
      {
        id: "encontrar",
        quiero: "sepan dónde estoy",
        boton: "Cómo llegar",
        bloque: {
          tipo: "mapa",
          titulo: "Dónde estamos",
          texto: "Con turno no esperás. Sin turno, si hay lugar, pasás.",
        },
        partes: "Dónde estás, qué días abrís y un botón de turno que se ve desde el primer segundo.",
      },
    ],
    quien: {
      titulo: "Quién te atiende",
      texto: "Siempre alguien que ya sabe cómo te gusta. Y si es tu primera vez, te preguntamos.",
    },
    preguntas: [
      ["¿Puedo cancelar?", "Sí, desde el mismo mensaje de confirmación."],
      ["¿Tengo que llamar?", "No. Elegís, confirmás y ya está."],
      ["¿Y si llego tarde?", "Avisanos y vemos cómo acomodarte."],
    ],
    respuestas: {
      instagram: "Instagram te trae mensajes. Esta página los convierte en turnos, sin que contestes uno por uno.",
      ninguno: "Con WhatsApp venís bien. No lo dejes: hacé que el pedido te llegue ordenado.",
    },
  },
};

/** Orden en la frase de la portada. */
export const ordenRubros: RubroId[] = [
  "inmobiliaria",
  "producto",
  "marca",
  "comercio",
  "profesional",
  "estudio",
  "turnos",
  "otra",
];

export const tengoOtra = "otra cosa";

export const canales: { id: CanalId; opcion: string; frase: string; respuesta: string; suma: string }[] = [
  {
    id: "instagram",
    opcion: "En Instagram",
    frase: "en Instagram",
    respuesta: "Instagram muestra. Esta página explica, convence y termina en un botón para escribirte.",
    suma: "Sumamos tus últimas publicaciones.",
  },
  {
    id: "portales",
    opcion: "En portales o marketplaces",
    frase: "en los portales",
    respuesta: "Ahí sos uno más entre cien. Acá sos el único.",
    suma: "Sumamos una ficha propia, con el mensaje ya escrito.",
  },
  {
    id: "recomendacion",
    opcion: "Por recomendación",
    frase: "por recomendación",
    respuesta: "El que te recomiendan igual te googlea. Que encuentre esto.",
    suma: "Sumamos quién sos, para el que llega sin conocerte.",
  },
  {
    id: "web",
    opcion: "Ya tengo una web",
    frase: "en una web que quiero mejorar",
    respuesta: "Entonces ya sabés qué le falta. Rescatamos lo que funciona y lo demás lo hacemos de nuevo.",
    suma: "Sumamos las preguntas que hoy contestás a mano.",
  },
  {
    id: "ninguno",
    opcion: "En ningún lado",
    frase: "en ningún lado todavía",
    respuesta: "Mejor: no hay nada que desarmar. El primer lugar donde te busquen va a ser tuyo.",
    suma: "Sumamos dónde estás y cuándo.",
  },
];

export const textoCaracter: Record<Caracter, { nombre: string; gusta: string; idea: string }> = {
  sobria: { nombre: "Sobria", gusta: "algo sobrio", idea: "Aire, orden y pocas palabras." },
  calida: { nombre: "Cálida", gusta: "algo cálido", idea: "Formas redondas y luz de tarde." },
  atrevida: { nombre: "Atrevida", gusta: "algo atrevido", idea: "Letras enormes y color de frente." },
  exclusiva: { nombre: "Exclusiva", gusta: "algo exclusivo", idea: "De noche, despacio, en detalle." },
};
