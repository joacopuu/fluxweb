import { ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
import { waLink, waMessages } from "@/config/whatsapp";
import { WhatsAppGlyph } from "@/components/brand/mark";
import { FormularioEmail } from "@/components/encuesta/formulario-email";
import { Invitacion } from "@/components/encuesta/entrada";
import { CopyEmail } from "@/components/ui/copy-email";
import { WaLink } from "@/components/ui/wa-link";

/** Contacto: primero el boceto, después WhatsApp, y el email para quien lo prefiera. */
export function Contact() {
  return (
    <section
      id="contacto"
      tabIndex={-1}
      data-zone-skin="noche"
      data-zone-wa="contacto"
      data-fab-hide
      className="py-[clamp(4.25rem,7.5vw,7.5rem)] outline-none"
      aria-labelledby="contacto-titulo"
    >
      <div className="wrap">
        <h2 id="contacto-titulo" className="t-display max-w-[12ch]">
          Contanos qué tenés <em>entre manos</em>.
        </h2>
        <Invitacion desde="contacto" className="mt-8" claseFrase="t-lead text-muted">
          En cinco toques tenés algo para mostrarnos. Es más fácil que explicarlo.
        </Invitacion>

        <div className="mt-[clamp(3.5rem,7vw,6rem)] grid gap-x-[clamp(2rem,7vw,8rem)] gap-y-14 lg:grid-cols-2">
          <div>
            <h3 className="t-sub">O escribinos directo</h3>
            <div className="mt-6">
              <WaLink context="contacto" className="btn btn-ghost">
                <WhatsAppGlyph className="h-[1.125rem] w-[1.125rem]" />
                Abrir WhatsApp
              </WaLink>
            </div>
            <p className="t-body mt-4 max-w-[38ch] text-muted">
              Es el {site.whatsapp.main.display}. Si no te contestamos ahí, probá el{" "}
              <a href={waLink(waMessages.contacto, "alt")} target="_blank" rel="noopener noreferrer" className="link link-on text-ink">
                {site.whatsapp.alt.display}
              </a>
              .
            </p>
            <div className="mt-8 grid justify-items-start gap-4">
              <CopyEmail />
              <a
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link link-on inline-flex items-center gap-1.5"
              >
                {site.instagram.handle} en Instagram
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only">(se abre en otra pestaña)</span>
              </a>
            </div>
          </div>
          <div>
            <h3 className="t-sub mb-5">O dejanos un mensaje</h3>
            <FormularioEmail desde="contacto" />
          </div>
        </div>
      </div>
    </section>
  );
}
