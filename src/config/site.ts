/**
 * Datos del estudio que no son "texto": nombres propios, enlaces y teléfonos.
 * El texto que se lee en pantalla vive en `src/content/`.
 */

export const site = {
  name: "FluxWeb",
  tagline: "Diseñamos proyectos que fluyen.",
  description:
    "Estudio de diseño y desarrollo web de Córdoba. Armá el boceto de tu web acá mismo, con el nombre de tu negocio, y mirá cómo quedaría antes de encargarla.",
  /**
   * URL pública. Se lee en el build (queda escrita en la canónica, Open Graph
   * y el sitemap). Con dominio propio: definir NEXT_PUBLIC_SITE_URL y volver a
   * publicar.
   */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://fluxweb-v2.joaquinpugatrossero.workers.dev").replace(/\/$/, ""),
  locale: "es-AR",
  city: "Córdoba",
  country: "Argentina",
  timeZone: "America/Argentina/Cordoba",
  email: "fluxwebpages@gmail.com",
  instagram: {
    handle: "@fluxwebpages",
    url: "https://www.instagram.com/fluxwebpages/",
  },
  /**
   * WhatsApp del estudio. No están asignados a ninguna persona del equipo.
   * `main` es el que usan el botón, los CTAs y el formulario.
   * `alt` aparece solo en contacto y en el footer.
   */
  whatsapp: {
    main: { number: "5493516518107", display: "351 651 8107" },
    alt: { number: "5493517684187", display: "351 768 4187" },
  },
} as const;

export const navLinks = [
  { label: "Trabajos", href: "/#trabajos" },
  { label: "Qué hacemos", href: "/#servicios" },
  { label: "Cómo trabajamos", href: "/#proceso" },
  { label: "Quiénes somos", href: "/#estudio" },
  { label: "Contacto", href: "/#contacto" },
] as const;

export type TeamMember = {
  name: string;
  role: string;
  focus: string;
  instagram: { handle: string; url: string };
};

export const team: TeamMember[] = [
  {
    name: "Francisco Aybar",
    role: "Desarrollo fullstack",
    focus: "Arquitectura, interfaz y performance de cada proyecto.",
    instagram: {
      handle: "@franciscoaybarr",
      url: "https://www.instagram.com/franciscoaybarr/",
    },
  },
  {
    name: "Joaquín Puga",
    role: "Desarrollo fullstack",
    focus: "Integraciones, mantenimiento y atención después del lanzamiento.",
    instagram: {
      handle: "@joacopugaa",
      url: "https://www.instagram.com/joacopugaa/",
    },
  },
  {
    name: "Joaquín Castellano",
    role: "Marketing",
    focus: "Posicionamiento, contenido y campañas para que el sitio traiga gente.",
    instagram: {
      handle: "@joacocastellanoo",
      url: "https://www.instagram.com/joacocastellanoo/",
    },
  },
];
