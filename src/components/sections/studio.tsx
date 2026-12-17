import { ArrowUpRight } from "lucide-react";
import { team } from "@/config/site";

/** Quiénes somos: tres renglones grandes, uno por persona. */
export function Studio() {
  return (
    <section
      id="estudio"
      tabIndex={-1}
      data-zone-skin="crema"
      data-zone-wa="estudio"
      className="cv py-[clamp(4.25rem,7.5vw,7.5rem)] outline-none"
      aria-labelledby="estudio-titulo"
    >
      <div className="wrap">
        <h2 id="estudio-titulo" className="t-lead max-w-[40ch] [text-wrap:balance]">
          Somos tres, en Córdoba. El que te contesta es el que la hace.
        </h2>
        <ul className="mt-[clamp(1.5rem,3vw,2.5rem)]">
          {team.map((person) => (
            <li key={person.name} className="border-t border-line py-[clamp(1.1rem,2vw,1.75rem)] lg:grid lg:grid-cols-[1.5fr_1fr_12rem] lg:items-baseline lg:gap-8">
              <h3 className="font-display text-[clamp(2rem,5.2vw,4.75rem)] font-medium leading-[1.02] tracking-[-0.03em]">
                {person.name}
              </h3>
              <p className="t-body mt-2 max-w-[38ch] text-muted lg:mt-0">
                <span className="text-ink">{person.role}.</span> {person.focus}
              </p>
              <a
                href={person.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link link-on mt-2 inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] lg:mt-0"
              >
                {person.instagram.handle}
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only">en Instagram (se abre en otra pestaña)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
