"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { WhatsAppGlyph } from "@/components/brand/mark";
import { waLink } from "@/config/whatsapp";
import { aFragmento, armarBoceto, mensajeBoceto, type Respuestas } from "@/lib/boceto/estado";
import { medir } from "@/lib/medir";
import { cn } from "@/lib/utils";
import { FormularioEmail } from "./formulario-email";

/** El enlace al boceto. Las respuestas van después del `#`: no pasan por el servidor. */
export function enlaceBoceto(r: Respuestas) {
  return `${window.location.origin}/boceto#${aFragmento(r)}`;
}

/** «Quiero esta web», «Compartir» y, para quien lo prefiera, el email. */
export function AccionesFinal({
  respuestas: r,
  compacto,
  sinEmail,
  desde,
}: {
  respuestas: Respuestas;
  /** En el celular, solo los dos botones. */
  compacto?: boolean;
  sinEmail?: boolean;
  desde: string;
}) {
  const [copiado, setCopiado] = useState<"" | "ok" | "no">("");
  const [email, setEmail] = useState(false);
  const enlace = enlaceBoceto(r);
  const b = armarBoceto(r);

  const compartir = async () => {
    medir("encuesta_compartida", { desde, rubro: r.rubro });
    const datos = {
      title: b.tieneNombre ? `La web de ${b.nombre}` : "El boceto de mi web",
      text: b.tieneNombre ? `Mirá cómo quedaría la web de ${b.nombre}.` : "Mirá cómo quedaría mi web.",
      url: enlace,
    };
    if (navigator.share) {
      try {
        await navigator.share(datos);
        return;
      } catch (e) {
        // Cancelar no es un error. Cualquier otra cosa: se copia el enlace.
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado("ok");
      window.setTimeout(() => setCopiado(""), 2600);
    } catch {
      setCopiado("no");
    }
  };

  return (
    <div className="acciones">
      <div className="flex gap-2.5">
        <a
          href={waLink(mensajeBoceto(r, enlace))}
          target="_blank"
          rel="noopener noreferrer"
          data-quiero
          className="btn btn-primary !min-h-14 min-w-0 flex-1 !px-3 !text-[1.0625rem]"
          onClick={() => medir("whatsapp", { desde, rubro: r.rubro, valor: r.caracter })}
        >
          <WhatsAppGlyph className="h-5 w-5" />
          Quiero esta web
        </a>
        <button type="button" className="btn btn-ghost !min-h-14 !px-4" onClick={compartir}>
          <Share2 className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.5} aria-hidden="true" />
          <span className="max-[359px]:sr-only">{copiado === "ok" ? "Copiado" : "Compartir"}</span>
        </button>
      </div>
      <p aria-live="polite" className="sr-only">
        {copiado === "ok" ? "Enlace copiado. Pegalo donde quieras." : ""}
      </p>
      {copiado === "no" ? (
        <input readOnly value={enlace} aria-label="Enlace a tu boceto" className="taller-campo mt-3" onFocus={(e) => e.currentTarget.select()} />
      ) : null}
      {sinEmail ? null : email ? (
        <div className="mt-5 border-t border-line pt-5">
          <FormularioEmail
            desde={desde}
            mensajeFijo={mensajeBoceto(r, enlace)}
            introduccion="Te escribimos nosotros. Tu boceto va adjunto al mensaje."
          />
        </div>
      ) : (
        <button type="button" className={cn("taller-enlace mt-2", compacto && "max-lg:hidden")} onClick={() => setEmail(true)}>
          Prefiero que me escriban por email
        </button>
      )}
    </div>
  );
}
