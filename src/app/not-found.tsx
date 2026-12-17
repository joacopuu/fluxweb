import type { Metadata } from "next";
import Link from "next/link";
import { Mark } from "@/components/brand/mark";
import { WaLink } from "@/components/ui/wa-link";
import { BotonArmar } from "@/components/encuesta/entrada";

export const metadata: Metadata = {
  title: "Esta página no existe",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main
      id="contenido"
      data-zone-skin="tinta"
      data-zone-wa="notFound"
      className="relative flex min-h-svh flex-col justify-center overflow-hidden pb-16 pt-[calc(var(--nav-h)+2rem)]"
    >
      <Mark className="pointer-events-none absolute -right-[12%] top-1/2 h-[120%] w-auto -translate-y-1/2 text-raise" />
      <div className="wrap relative">
        <h1 className="t-mega max-w-[9ch]">
          Esta página no <em>existe</em>.
        </h1>
        <p className="t-lead mt-8 max-w-[38ch] text-muted">
          La tuya sí podría existir. Ya que estás acá, mirá cómo quedaría.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
          <BotonArmar desde="404" />
          <Link href="/" className="link link-on">
            Volver al inicio
          </Link>
          <Link href="/#trabajos" className="link link-on">
            Ver los trabajos
          </Link>
          <WaLink context="notFound" className="link link-on">
            Avisarnos por WhatsApp
          </WaLink>
        </div>
        <p className="t-mono mt-12 text-muted">Error 404</p>
      </div>
    </main>
  );
}
