"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Boceto } from "@/components/boceto/boceto";
import { BotonArmar } from "@/components/encuesta/entrada";
import { FraseRubros } from "@/components/encuesta/frase";
import { armarBoceto, completa, type Boceto as Datos, type Respuestas } from "@/lib/boceto/estado";
import { abrirEncuesta, useEncuesta } from "@/lib/boceto/encuesta";
import { medirVista } from "@/lib/medir";
import type { RubroId } from "@/content/rubros";

/** La vuelta que da sola: un rubro y un carácter por parada, para que se vea la variedad. */
const vuelta: Respuestas[] = [
  { rubro: "inmobiliaria", caracter: "calida" },
  { rubro: "producto", caracter: "atrevida" },
  { rubro: "marca", caracter: "exclusiva" },
  { rubro: "comercio", caracter: "sobria" },
  { rubro: "profesional", caracter: "calida" },
  { rubro: "estudio", caracter: "atrevida" },
  { rubro: "turnos", caracter: "exclusiva" },
];
const PARADA = 2800;

type Capa = { id: number; datos: Datos };

/**
 * La parte viva de la portada. Mientras nadie toca nada, la web que asoma
 * recorre una vez los rubros y la palabra que le corresponde se enciende: es
 * la explicación de qué pasa si la tocás. Con el primer gesto, para.
 */
export function PortadaViva({ children }: { children: ReactNode }) {
  const encuesta = useEncuesta();
  const { abierta } = encuesta;
  // Mientras el taller se abre encima, la portada no se mueve.
  const [respuestas, setRespuestas] = useState(encuesta.respuestas);
  if (!abierta && respuestas !== encuesta.respuestas) setRespuestas(encuesta.respuestas);
  const empezada = Boolean(respuestas.rubro);
  const vista = useRef<HTMLDivElement>(null);
  const [parada, setParada] = useState(0);
  const [asomado, setAsomado] = useState<RubroId | null>(null);
  const [quieta, setQuieta] = useState(false);

  const mostrado: Respuestas = useMemo(() => {
    if (asomado && asomado !== "otra") return vuelta.find((v) => v.rubro === asomado)!;
    if (empezada) return respuestas;
    return vuelta[parada];
  }, [asomado, empezada, respuestas, parada]);
  const datos = useMemo(() => armarBoceto(mostrado), [mostrado]);

  // Dos capas: la nueva se descubre encima de la anterior.
  const [capas, setCapas] = useState<Capa[]>([{ id: 0, datos }]);
  const ultima = capas[capas.length - 1];
  if (ultima.datos !== datos) setCapas([ultima, { id: ultima.id + 1, datos }]);

  useEffect(() => {
    if (quieta || empezada || abierta || asomado) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let enPantalla = true;
    const io = new IntersectionObserver(([e]) => (enPantalla = e.isIntersecting));
    if (vista.current) io.observe(vista.current);
    const paso = () => {
      timer = window.setTimeout(paso, PARADA);
      if (!enPantalla || document.hidden) return;
      setParada((p) => {
        const n = (p + 1) % vuelta.length;
        // Una sola vuelta: al volver al principio, descansa.
        if (n === 0) setQuieta(true);
        return n;
      });
    };
    // La primera parada es más larga: antes hay que leer el titular.
    timer = window.setTimeout(paso, parada === 0 ? 5200 : PARADA);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
    // `parada` solo decide la primera espera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quieta, empezada, abierta, asomado]);

  useEffect(() => medirVista("portada"), []);

  const elegir = (id: RubroId) =>
    abrirEncuesta({
      desde: "portada",
      datos: id === "otra" ? { rubro: "otra" } : { rubro: id },
      manda: true,
      origen: vista.current,
      previa: datos.escena === id ? datos.caracter : vuelta.find((v) => v.rubro === id)?.caracter,
      paso: id === "otra" ? "rubro" : respuestas.rubro === id ? undefined : respuestas.nombre ? "objetivo" : "nombre",
    });

  return (
    <>
      <div className="portada-texto">
        {children}
        <FraseRubros
          onElegir={elegir}
          onAsomar={(id) => {
            setAsomado(id);
            if (id) setQuieta(true);
          }}
          activo={asomado ?? mostrado.rubro}
          className="portada-frase"
        />
        {empezada ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <BotonArmar desde="portada" />
            <p className="t-small max-w-[26ch] text-muted [overflow-wrap:anywhere]">
              {completa(respuestas)
                ? `${armarBoceto(respuestas).nombre} ya tiene boceto.`
                : `${armarBoceto(respuestas).nombre} quedó a medio armar.`}
            </p>
          </div>
        ) : null}
      </div>
      <div ref={vista} data-origen className="portada-vista">
        {capas.map((c, i) => (
          <div key={c.id} className="portada-capa" data-entra={i > 0 || undefined}>
            <Boceto datos={c.datos} recorte="portada" quieto prioridad={c.id === 0} />
          </div>
        ))}
        {/* La web que asoma también se toca. */}
        <button
          type="button"
          className="absolute inset-0 z-10 cursor-pointer"
          data-armar="portada_vista"
          data-cursor="Armar mi web"
          aria-label="Armar mi web"
          tabIndex={-1}
          onClick={() =>
            empezada
              ? abrirEncuesta({ desde: "portada_vista", origen: vista.current })
              : elegir(mostrado.rubro!)
          }
        />
      </div>
    </>
  );
}
