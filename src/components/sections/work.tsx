import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cases, type CaseStudy } from "@/content/cases";
import { Invitacion } from "@/components/encuesta/entrada";
import { BrowserFrame, PhoneFrame } from "@/components/ui/frames";
import { LazyClip } from "@/components/ui/lazy-clip";
import { Drift, Unveil } from "@/components/ui/scroll-fx";
import { TiltedGridHero } from "@/components/ui/tilted-grid-hero";
import { cn } from "@/lib/utils";

const countWords = ["", "Un", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho"];

/** Las diez baldosas del cilindro: capturas reales, con el marco horneado. */
const tiles = Array.from({ length: 10 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return {
    src: `/work/cilindro/${n}.webp`,
    srcSet: `/work/cilindro/${n}-s.webp 640w, /work/cilindro/${n}.webp 1120w`,
  };
});

/** Lo que se ve al salir del portal: la tesis de la sección. */
export function WorkIntro() {
  // El número sale de los casos cargados: al sumar uno, el titular lo cuenta.
  const live = cases.filter((item) => item.live).length;
  return (
    <h2 className="t-display wrap">
      <span className="block max-w-[15ch]">
        {countWords[live] ?? live} sitios en línea, y ninguno se parece a <em>nosotros</em>.
      </span>
    </h2>
  );
}

/** Las pantallas de esos sitios, en una fila curva que se puede arrastrar. */
export function WorkReel() {
  return (
    <div data-zone-skin="crema" data-zone-wa="trabajos" className="pb-[clamp(0.5rem,2vw,2rem)] pt-[clamp(0.5rem,2vw,2rem)]">
      <TiltedGridHero
        images={tiles}
        speed={7}
        aspectRatio={1120 / 736}
        gap={5}
        curve={74}
        fade={7}
        cursorLabel="Arrastrá"
        className="h-[clamp(19rem,36vw,34rem)] w-full"
      />
    </div>
  );
}

function Chapter({ item, flip }: { item: CaseStudy; flip: boolean }) {
  const href = `/trabajos/${item.slug}`;
  return (
    <section
      data-zone-skin={item.skin}
      data-zone-wa={item.wa}
      className="cv py-[clamp(3.25rem,6vw,6rem)]"
      aria-labelledby={`caso-${item.slug}`}
    >
      <div className="wrap grid-12 items-center gap-y-10">
        <div className={cn("relative col-span-12 lg:col-span-8", flip ? "lg:order-2 lg:col-start-5" : "")}>
          <Unveil>
            <Link href={href} data-cursor="Ver caso" className="block">
              <span className="sr-only">Ver el caso de {item.name}: </span>
              <ViewTransition name={`caso-${item.slug}`} share="morph" default="none">
                <BrowserFrame host={item.live?.host ?? "este sitio"}>
                  {item.clip ? (
                    <LazyClip {...item.clip} className="block h-auto w-[101.4%] max-w-none bg-raise" />
                  ) : (
                    <Image
                      src={item.hero.src}
                      alt={item.hero.alt}
                      width={item.hero.width}
                      height={item.hero.height}
                      sizes="(min-width: 1024px) 64vw, 100vw"
                      className="block h-auto w-full"
                    />
                  )}
                </BrowserFrame>
              </ViewTransition>
            </Link>
          </Unveil>
          {item.phone ? (
            <div
              className={cn(
                "pointer-events-none absolute bottom-[-12%] hidden w-[19%] max-w-[12rem] lg:block",
                flip ? "right-[4%]" : "left-[4%]",
              )}
            >
              <Drift from={14} to={-14}>
                <PhoneFrame>
                  <Image
                    src={item.phone.src}
                    alt={item.phone.alt}
                    width={item.phone.width}
                    height={item.phone.height}
                    sizes="14vw"
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                </PhoneFrame>
              </Drift>
            </div>
          ) : null}
        </div>

        <div className={cn("col-span-12 lg:col-span-4", flip ? "lg:order-1 lg:row-start-1" : "")}>
          <h3 id={`caso-${item.slug}`} className="t-client !text-[clamp(2.4rem,5vw,5rem)]">
            {item.name}
          </h3>
          <p className="t-lead mt-5 max-w-[34ch]">{item.summary}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link href={href} className="btn btn-ghost">
              Ver cómo lo hicimos
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            {item.live ? (
              <a
                href={item.live.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link link-on inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem]"
              >
                {item.live.host}
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only">(se abre en otra pestaña)</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {item.datos ? (
        <div className="wrap mt-[clamp(2.5rem,5.5vw,5rem)]">
          <Invitacion desde={`trabajo_${item.slug}`} datos={item.datos} claseFrase="t-client-sub">
            {item.cta}
          </Invitacion>
        </div>
      ) : null}
    </section>
  );
}

export function WorkChapters() {
  return cases
    .filter((item) => item.clip)
    .map((item, i) => <Chapter key={item.slug} item={item} flip={i % 2 === 1} />);
}
