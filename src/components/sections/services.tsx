"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { automations, services, type Service } from "@/content/services";
import { BotonArmar } from "@/components/encuesta/entrada";
import { Collapse } from "@/components/ui/collapse";
import { cn } from "@/lib/utils";

function Row({ service, open, onToggle }: { service: Service; open: boolean; onToggle: () => void }) {
  const panel = `servicio-${service.id}`;
  const header = `${panel}-titulo`;
  return (
    <li className="border-b border-line">
      <h3>
        <button
          type="button"
          id={header}
          aria-expanded={open}
          aria-controls={panel}
          onClick={onToggle}
          className="group flex w-full cursor-pointer items-center justify-between gap-6 py-[clamp(0.85rem,1.5vw,1.35rem)] text-left"
        >
          <span
            className={cn(
              "font-display text-[clamp(1.4rem,3.3vw,2.9rem)] font-medium leading-[1.1] tracking-[-0.025em] transition-[color,transform] duration-300 ease-ui",
              "[@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-2",
              open && "italic text-accent",
            )}
          >
            {service.name}
          </span>
          <Plus
            className={cn("h-6 w-6 shrink-0 transition-transform duration-300 ease-ui", open && "rotate-45")}
            strokeWidth={1.25}
            aria-hidden="true"
          />
        </button>
      </h3>
      <Collapse open={open} id={panel} labelledBy={header}>
        <div className="grid-12 gap-y-7 pb-[clamp(1.75rem,3.5vw,3rem)] pt-1">
          <div className="col-span-12 md:col-span-7 lg:col-span-6">
            <p className="t-lead">{service.what}</p>
            {service.real ? (
              <Link href={service.real.href} className="link link-on mt-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem]">
                {service.real.label}
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
          <div className="col-span-12 md:col-span-4 md:col-start-9">
            <p className="t-body mb-4">{service.invita}</p>
            <BotonArmar desde={`servicio_${service.id}`} datos={service.datos} />
            <p className="t-small mt-4 text-muted">En la jerga: {service.tipo.toLowerCase()}.</p>
          </div>
          {service.automation ? (
            <dl className="col-span-12 grid gap-x-[clamp(2rem,5vw,5rem)] gap-y-6 md:grid-cols-2">
              {automations.map((a) => (
                <div key={a.pain}>
                  <dt className="font-medium">«{a.pain}»</dt>
                  <dd className="t-body mt-1 max-w-[44ch] text-muted">{a.fix}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </Collapse>
    </li>
  );
}

/** Qué hacemos: un solo titular que cada renglón completa. */
export function Services() {
  const [open, setOpen] = useState<string | null>(services[0].id);
  return (
    <section
      id="servicios"
      tabIndex={-1}
      data-zone-skin="crema"
      data-zone-wa="servicios"
      className="cv py-[clamp(4.25rem,7.5vw,7.5rem)] outline-none"
      aria-labelledby="servicios-titulo"
    >
      <div className="wrap">
        <h2 id="servicios-titulo" className="t-display">
          Quiero…
        </h2>
        <ul className="mt-[clamp(1.25rem,3vw,2.5rem)] border-t border-line">
          {services.map((service) => (
            <Row
              key={service.id}
              service={service}
              open={open === service.id}
              onToggle={() => setOpen((cur) => (cur === service.id ? null : service.id))}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
