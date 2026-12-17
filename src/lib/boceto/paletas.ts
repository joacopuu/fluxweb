/**
 * Colores de cada boceto: un rubro y un carácter dan una paleta propia.
 * Las usan el sitio y el script que renderiza las escenas
 * (`scripts/arte/render.mjs`), así la imagen y la página comparten la luz.
 *
 * `pruebas/paletas.spec.ts` revisa que el texto y los botones se lean (AA).
 */
export const caracteres = ["sobria", "calida", "atrevida", "exclusiva"] as const;
export type Caracter = (typeof caracteres)[number];

export const rubrosConEscena = [
  "producto",
  "inmobiliaria",
  "marca",
  "profesional",
  "comercio",
  "estudio",
  "turnos",
] as const;
export type RubroConEscena = (typeof rubrosConEscena)[number];

export type Paleta = {
  fondo: string;
  tinta: string;
  acento: string;
  /** Texto sobre el acento. */
  sobre: string;
  /** Un segundo fondo, cercano al primero. */
  suave: string;
  /** El tono más profundo (o el contrapunto, en las atrevidas). */
  hondo: string;
};

const p = (fondo: string, tinta: string, acento: string, sobre: string, suave: string, hondo: string): Paleta => ({
  fondo,
  tinta,
  acento,
  sobre,
  suave,
  hondo,
});

export const paletas: Record<RubroConEscena, Record<Caracter, Paleta>> = {
  inmobiliaria: {
    sobria: p("#eef1f0", "#16211f", "#1f4b43", "#f2f6f4", "#d9e0dd", "#16211f"),
    calida: p("#f4e0c6", "#3a2418", "#a8421b", "#fff3e4", "#e9c9a0", "#5a2e1a"),
    atrevida: p("#2f55f5", "#ffffff", "#ffe14a", "#10194a", "#4a6cff", "#10194a"),
    exclusiva: p("#0f1413", "#e9e4d8", "#c9a66b", "#14110a", "#1a2220", "#080b0a"),
  },
  producto: {
    sobria: p("#f1f2f5", "#14161c", "#3346d3", "#ffffff", "#dde0e8", "#14161c"),
    calida: p("#fbe9e4", "#47201f", "#b93247", "#fff4f1", "#f3cfc7", "#7a2230"),
    atrevida: p("#ffd400", "#121212", "#121212", "#ffd400", "#ffe55c", "#e0431b"),
    exclusiva: p("#0b1016", "#e6eef5", "#8fc7e8", "#0a1118", "#141c25", "#05080c"),
  },
  marca: {
    sobria: p("#e9ebe4", "#1f241b", "#4a5a33", "#f3f6ec", "#d3d8c9", "#1f241b"),
    calida: p("#f5e3d7", "#3c1f1a", "#a8432d", "#fff1e8", "#e8c4ae", "#6b2a1c"),
    atrevida: p("#ff5230", "#1b0500", "#1b0500", "#ffd9cc", "#ff7a5c", "#ffe3d6"),
    exclusiva: p("#17110f", "#f0e3d8", "#d98e62", "#1b0e07", "#231a17", "#0c0807"),
  },
  profesional: {
    sobria: p("#f1f3f3", "#1b2430", "#27425f", "#f3f6fa", "#dde3e6", "#1b2430"),
    calida: p("#e6ebdf", "#25301f", "#4e6b3a", "#f5f9ee", "#cbd6bd", "#2e4023"),
    atrevida: p("#c8f169", "#10200a", "#10200a", "#c8f169", "#ddfb93", "#1e4d2b"),
    exclusiva: p("#0e141c", "#e4e9ef", "#d4c08a", "#14120a", "#17202b", "#080c12"),
  },
  comercio: {
    sobria: p("#f3f3ef", "#1d1c18", "#b8321b", "#ffffff", "#e2e1d9", "#1d1c18"),
    calida: p("#fff0cf", "#43260b", "#ac4808", "#fff6e3", "#fbd98f", "#6e3a0a"),
    atrevida: p("#12b574", "#04140d", "#04140d", "#d6ffec", "#45d297", "#fff3b0"),
    exclusiva: p("#1c0b10", "#f5e3dc", "#e0a458", "#1c0b10", "#2a1219", "#10060a"),
  },
  estudio: {
    sobria: p("#efefee", "#111112", "#cc2c05", "#ffffff", "#dcdcda", "#111112"),
    calida: p("#f7dbe4", "#3a1430", "#a3245f", "#fff0f5", "#f0b9cd", "#5b1542"),
    atrevida: p("#ff7cc9", "#1e0417", "#1e0417", "#ffd3ec", "#ffa6db", "#2b37f0"),
    exclusiva: p("#0c0c0e", "#f1f1ee", "#ff7a4d", "#160803", "#17171b", "#050506"),
  },
  turnos: {
    sobria: p("#eff3f6", "#12222d", "#0b657f", "#f0fafd", "#d6e1e8", "#12222d"),
    calida: p("#dff0e6", "#17352b", "#1c7052", "#f1fbf5", "#b9dfcb", "#1b4d3b"),
    atrevida: p("#ffb000", "#1d1200", "#1d1200", "#ffc13b", "#ffc94d", "#d43a00"),
    exclusiva: p("#0d1714", "#e4f0ea", "#8fd3b6", "#0a1612", "#14231e", "#060c0a"),
  },
};
