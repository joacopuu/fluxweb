"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { armarBoceto, completa, type Respuestas } from "@/lib/boceto/estado";
import { abrirEncuesta, useEncuesta } from "@/lib/boceto/encuesta";
import { medirVista } from "@/lib/medir";
import { cn } from "@/lib/utils";

/** El botón de la encuesta se llama siempre igual, para que se reconozca. */
export const NOMBRE_BOTON = "Armar mi web";

/**
 * Una entrada a la encuesta. Arranca con lo que la sección ya sabe (`datos`)
 * y, si la persona ya empezó, sigue donde había quedado.
 */
export function BotonArmar({
  desde,
  datos,
  manda,
  className = "btn btn-primary",
  children = NOMBRE_BOTON,
}: {
  desde: string;
  datos?: Respuestas;
  /** `true` si la persona eligió esto recién: pisa lo que había. */
  manda?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        medirVista(desde);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [desde]);
  return (
    <button
      ref={ref}
      type="button"
      data-armar={desde}
      className={className}
      onClick={(e) => abrirEncuesta({ desde, datos, manda, origen: e.currentTarget })}
    >
      {children}
    </button>
  );
}

/**
 * Invitación con su frase. La frase es de cada sección; si la persona ya tiene
 * una web empezada, se la recuerda con su nombre.
 */
export function Invitacion({
  desde,
  datos,
  children,
  className,
  claseFrase = "t-sub",
}: {
  desde: string;
  datos?: Respuestas;
  children: ReactNode;
  className?: string;
  claseFrase?: string;
}) {
  const { respuestas } = useEncuesta();
  const empezada = Boolean(respuestas.rubro);
  const b = empezada ? armarBoceto(respuestas) : null;
  const frase = b
    ? completa(respuestas)
      ? `${b.tieneNombre ? b.nombre : "Tu web"} ya tiene boceto. Está como la dejaste.`
      : `${b.tieneNombre ? b.nombre : "Tu web"} quedó a medio armar. Seguila desde donde estaba.`
    : children;
  return (
    <div className={cn("flex flex-wrap items-center gap-x-8 gap-y-5", className)}>
      <p className={cn(claseFrase, "max-w-[26ch] [overflow-wrap:anywhere]")}>{frase}</p>
      <BotonArmar desde={desde} datos={datos} />
    </div>
  );
}
