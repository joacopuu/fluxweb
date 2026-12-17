import { Archivo, Cormorant, Figtree, Host_Grotesk, Jost, Young_Serif } from "next/font/google";

/**
 * Las tipografías de los bocetos. Ninguna es la nuestra: la web de cada
 * persona no habla con la voz de FluxWeb. No se precargan, así que el
 * navegador baja solo las del carácter que está en pantalla.
 */
const host = Host_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--bo-host" });
const young = Young_Serif({ subsets: ["latin"], weight: "400", display: "swap", preload: false, variable: "--bo-young" });
const figtree = Figtree({ subsets: ["latin"], display: "swap", preload: false, variable: "--bo-figtree" });
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  preload: false,
  variable: "--bo-archivo",
});
const cormorant = Cormorant({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
  variable: "--bo-cormorant",
});
const jost = Jost({ subsets: ["latin"], display: "swap", preload: false, variable: "--bo-jost" });

export const fuentesBoceto = [host, young, figtree, archivo, cormorant, jost].map((f) => f.variable).join(" ");
