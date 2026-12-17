import Link from "next/link";
import { navLinks, site, team } from "@/config/site";
import { waLink, waMessages } from "@/config/whatsapp";
import { cases } from "@/content/cases";
import { Mark, WhatsAppGlyph } from "@/components/brand/mark";
import { CordobaClock } from "@/components/ui/cordoba-clock";
import { MaskReveal } from "@/components/ui/mask-reveal";
import { Magnetic } from "@/components/ui/magnetic";
import { WaLink } from "@/components/ui/wa-link";
import { BotonArmar } from "@/components/encuesta/entrada";

function Column({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h3 className="t-small mb-4 font-medium text-muted">{title}</h3>
      <ul className="flex flex-col gap-2.5 text-[0.9375rem]">{children}</ul>
    </div>
  );
}

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Footer() {
  return (
    <footer data-zone-skin="oliva" data-zone-wa="contacto" data-fab-hide className="cv pb-8 pt-[clamp(4.25rem,7.5vw,7.5rem)]">
      <div className="wrap">
        <MaskReveal as="p" className="t-mega !text-[clamp(2.6rem,10.4vw,9.5rem)]">
          Tenés la idea. Falta <em>verla</em>.
        </MaskReveal>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Magnetic>
            <BotonArmar desde="pie" className="btn btn-primary !min-h-14 !px-7 !text-base" />
          </Magnetic>
          <WaLink context="contacto" className="link link-on inline-flex min-h-11 items-center gap-2">
            <WhatsAppGlyph className="h-[1.125rem] w-[1.125rem]" />
            O escribinos por WhatsApp
          </WaLink>
        </div>

        <div className="mt-[clamp(3rem,7vw,6rem)] grid grid-cols-2 gap-x-6 gap-y-12 border-t border-line pt-10 lg:grid-cols-4">
          <Column title="Sitio" className="max-sm:order-1">
            {navLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacidad" className="link">
                Privacidad
              </Link>
            </li>
          </Column>
          <Column title="Trabajos en línea" className="max-sm:order-3">
            {cases.map((item) =>
              item.live ? (
                <li key={item.slug}>
                  <a href={item.live.url} className="link" {...ext}>
                    {item.live.host}
                  </a>
                </li>
              ) : null,
            )}
          </Column>
          <Column title="Estudio" className="max-sm:order-2">
            <li>
              <a href={site.instagram.url} className="link" {...ext}>
                Instagram {site.instagram.handle}
              </a>
            </li>
            {team.map((person) => (
              <li key={person.name}>
                <a href={person.instagram.url} className="link" {...ext}>
                  {person.name}
                </a>
              </li>
            ))}
          </Column>
          <Column title="Contacto" className="max-sm:order-4 max-sm:[&_a]:text-[0.875rem]">
            <li>
              <a href={`mailto:${site.email}`} className="link [overflow-wrap:anywhere]">
                {site.email}
              </a>
            </li>
            <li>
              <a href={waLink(waMessages.contacto, "main")} className="link" {...ext}>
                WhatsApp {site.whatsapp.main.display}
              </a>
            </li>
            <li>
              <a href={waLink(waMessages.contacto, "alt")} className="link" {...ext}>
                WhatsApp {site.whatsapp.alt.display}
              </a>
            </li>
          </Column>
        </div>

        <div className="mt-14 flex flex-col gap-4 text-[0.875rem] lg:flex-row lg:items-center lg:justify-between">
          <p className="flex items-center gap-2.5">
            <Mark className="h-5 w-auto" />
            <span className="font-display text-[1.0625rem] italic">{site.tagline}</span>
          </p>
          <p className="text-muted">
            Córdoba, Argentina. Acá son las <CordobaClock className="t-mono text-ink" />
          </p>
          <p className="text-muted">© 2026 FluxWeb. Este sitio también lo hicimos nosotros.</p>
        </div>
      </div>
    </footer>
  );
}
