import type { Metadata } from "next";
import { VerBoceto } from "@/components/encuesta/ver-boceto";

export const metadata: Metadata = {
  title: "Mirá cómo quedaría esta web",
  description: "Un boceto hecho en FluxWeb. Abrilo, recorrelo y armá el tuyo.",
  // Cada boceto vive en el fragmento del enlace: no hay nada para indexar.
  robots: { index: false, follow: true },
  alternates: { canonical: "/boceto" },
  openGraph: {
    title: "Mirá cómo quedaría esta web",
    description: "Un boceto hecho en FluxWeb. Abrilo y recorrelo.",
    url: "/boceto",
  },
};

export default function BocetoPage() {
  return <VerBoceto />;
}
