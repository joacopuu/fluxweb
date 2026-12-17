"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, X } from "lucide-react";
import { canales, textoCaracter, type RubroId } from "@/content/rubros";
import {
  LARGO_OTRA,
  armarBoceto,
  pasoPendiente,
  pasos,
  propuesta,
  punto,
  type Paso,
  type Respuestas,
} from "@/lib/boceto/estado";
import { anotarPaso, cerrarEncuesta, irAPaso, responder, respuestasAhora, useEncuesta } from "@/lib/boceto/encuesta";
import { caracteres, type Caracter } from "@/lib/boceto/paletas";
import { medir } from "@/lib/medir";
import { cn } from "@/lib/utils";
import { AccionesFinal } from "./acciones";
import { FraseResumen, FraseRubros } from "./frase";
import { Pista, type Escenario } from "./pista";
import "./encuesta.css";

const preguntas: Record<Exclude<Paso, "final">, string> = {
  rubro: "¿Qué tenés entre manos?",
  nombre: "¿Cómo se llama?",
  objetivo: "¿Qué querés que haga la gente cuando entre?",
  caracter: "¿Cómo la sentís?",
  canal: "¿Dónde te encuentran hoy?",
};

const reducido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Desde dónde se abre: un recorte del tamaño del botón que se tocó. */
function recorteDe(origen: HTMLElement | null) {
  const r = (origen?.closest<HTMLElement>("[data-origen]") ?? origen)?.getBoundingClientRect();
  if (!r || r.width === 0 || r.bottom < 0 || r.top > window.innerHeight) return "inset(100% 0% 0% 0% round 0px)";
  return `inset(${Math.max(0, r.top)}px ${Math.max(0, window.innerWidth - r.right)}px ${Math.max(0, window.innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 14px)`;
}

/**
 * El taller: la web de la persona a pantalla completa y, al pie (o al costado,
 * en escritorio), la pregunta que sigue. Cada respuesta cambia una sola cosa
 * de la página, y es esa la que se mueve.
 */
export default function Taller() {
  const { respuestas: r, paso, desde, origen, previa } = useEncuesta();
  const raiz = useRef<HTMLDivElement>(null);
  const muelle = useRef<HTMLDivElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const escenario = useRef<Escenario>(null);
  const saliendo = useRef(false);
  const vuelveAlFinal = useRef(false);
  const [escribiendo, setEscribiendo] = useState(false);
  const [asomado, setAsomado] = useState<RubroId | null>(null);
  const [plegado, setPlegado] = useState(true);
  const [probo, setProbo] = useState(false);
  const [aviso, setAviso] = useState("");

  const caracter = r.caracter ?? previa;
  const visto: Respuestas = useMemo(
    () => ({ ...r, caracter, ...(paso === "rubro" && asomado && asomado !== "otra" ? { rubro: asomado } : {}) }),
    [r, caracter, paso, asomado],
  );
  const b = useMemo(() => armarBoceto(r), [r]);

  /* ── entrar y salir ────────────────────────────────────────── */
  const salir = useCallback(() => {
    const el = raiz.current;
    if (!el || saliendo.current) return;
    saliendo.current = true;
    const fin = () => {
      cerrarEncuesta();
      origen?.focus({ preventScroll: true });
    };
    if (reducido()) return fin();
    const a = el.animate([{ clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: recorteDe(origen) }], {
      duration: 300,
      easing: "cubic-bezier(0.32, 0.72, 0, 1)",
      fill: "forwards",
    });
    a.onfinish = fin;
    a.oncancel = fin;
  }, [origen]);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (reducido()) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
      return;
    }
    el.animate([{ clipPath: recorteDe(origen) }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }], {
      duration: 480,
      easing: "cubic-bezier(0.32, 0.72, 0, 1)",
    });
    // Solo al abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Antes de pintar: si el «atrás» se anotara después, tocarlo apenas se abre
  // sacaría a la persona del sitio.
  useLayoutEffect(() => {
    // El resto del sitio queda quieto y fuera del alcance del teclado.
    const otros = Array.from(document.body.children).filter(
      (n): n is HTMLElement => n instanceof HTMLElement && n !== raiz.current && !n.inert && n.tagName !== "SCRIPT",
    );
    otros.forEach((n) => (n.inert = true));
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    // El botón «atrás» del teléfono cierra el taller, no el sitio.
    window.history.pushState(null, "", window.location.href);
    const atras = () => salir();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") window.history.back();
    };
    window.addEventListener("popstate", atras);
    window.addEventListener("keydown", tecla);
    return () => {
      otros.forEach((n) => (n.inert = false));
      html.style.overflow = antes;
      window.removeEventListener("popstate", atras);
      window.removeEventListener("keydown", tecla);
    };
  }, [salir]);

  // La barra del teléfono toma el color de su web.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const antes = meta?.content;
    if (meta) meta.content = armarBoceto(visto).paleta.fondo;
    return () => {
      if (meta && antes) meta.content = antes;
    };
  }, [visto]);

  // Con el teclado abierto, el taller ocupa lo que queda visible.
  useEffect(() => {
    const vv = window.visualViewport;
    const el = raiz.current;
    if (!vv || !el) return;
    const ajustar = () => {
      // Con zoom de dos dedos también se achica: ahí no hay que tocar nada.
      if (vv.scale > 1.01) return;
      el.style.height = `${Math.round(vv.height)}px`;
      el.style.transform = vv.offsetTop ? `translateY(${Math.round(vv.offsetTop)}px)` : "";
    };
    ajustar();
    vv.addEventListener("resize", ajustar);
    vv.addEventListener("scroll", ajustar);
    return () => {
      vv.removeEventListener("resize", ajustar);
      vv.removeEventListener("scroll", ajustar);
    };
  }, []);

  // Cuánto tapa la pregunta: la web deja ese lugar libre al final.
  useEffect(() => {
    const m = muelle.current;
    const el = raiz.current;
    if (!m || !el) return;
    let cuadro = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(cuadro);
      cuadro = requestAnimationFrame(() => {
        const abajo = window.innerWidth < 1024;
        el.style.setProperty("--dock", abajo ? `${m.offsetHeight}px` : "0px");
      });
    });
    ro.observe(m);
    return () => {
      cancelAnimationFrame(cuadro);
      ro.disconnect();
    };
  }, []);

  /* ── las respuestas ────────────────────────────────────────── */
  // Lo que una sección ya sabía no se vuelve a preguntar: se va a lo que falta.
  const seguir = useCallback(() => {
    vuelveAlFinal.current = false;
    irAPaso(pasoPendiente(respuestasAhora()));
  }, []);

  const elegirRubro = (id: RubroId) => {
    setAsomado(null);
    if (id === "otra") {
      responder({ rubro: "otra" });
      return;
    }
    responder({ rubro: id });
    anotarPaso("rubro", id);
    setAviso(`Tu web ya es de ${armarBoceto({ rubro: id }).rubro.que.toLowerCase()}.`);
    escenario.current?.arriba();
    seguir();
  };

  const listoNombre = useCallback(
    (vacio?: boolean) => {
      if (vacio) responder({ nombre: "" });
      (document.activeElement as HTMLElement | null)?.blur();
      setEscribiendo(false);
      anotarPaso("nombre", vacio ? "sin_nombre" : "con_nombre");
      escenario.current?.arriba();
      seguir();
    },
    [seguir],
  );

  const alCaracter = useCallback((c: Caracter) => {
    responder({ caracter: c });
    setProbo(true);
    setAviso(`${textoCaracter[c].nombre}. ${textoCaracter[c].idea}`);
  }, []);

  const volver = () => {
    const i = pasos.indexOf(paso);
    if (vuelveAlFinal.current) {
      vuelveAlFinal.current = false;
      return irAPaso("final");
    }
    if (i > 0) irAPaso(pasos[i - 1]);
    else window.history.back();
  };

  const cambiar = (p: Paso) => {
    vuelveAlFinal.current = true;
    setPlegado(true);
    escenario.current?.arriba();
    irAPaso(p);
  };

  // Cada pregunta nueva recibe el foco, sin abrir el teclado del teléfono.
  useEffect(() => {
    if (paso === "nombre" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const t = window.setTimeout(() => escenario.current?.enfocarNombre(), 380);
      return () => window.clearTimeout(t);
    }
    titulo.current?.focus({ preventScroll: true });
  }, [paso]);

  // El final se cuenta una vez por apertura.
  const terminada = useRef(false);
  useEffect(() => {
    if (paso !== "final" || terminada.current) return;
    terminada.current = true;
    medir("encuesta_terminada", { desde, rubro: r.rubro, valor: r.caracter });
  }, [paso, desde, r.rubro, r.caracter]);

  const edicion = useMemo(
    () =>
      paso === "nombre"
        ? {
            valor: r.nombre ?? "",
            onCambio: (v: string) => responder({ nombre: v }),
            onListo: () => listoNombre(),
            etiqueta: "El nombre de tu negocio, sobre tu web",
          }
        : undefined,
    [paso, r.nombre, listoNombre],
  );

  const nombre = r.nombre?.trim() ?? "";
  const { partes, porque, caso } = propuesta(b);

  let contenido: ReactNode = null;
  if (paso === "rubro") {
    contenido =
      r.rubro === "otra" ? (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!r.otra?.trim()) return;
            anotarPaso("rubro", "otra");
            seguir();
          }}
        >
          <label htmlFor="otra-cosa" className="taller-pista-texto">
            Contalo como se lo dirías a un amigo.
          </label>
          <input
            id="otra-cosa"
            className="taller-campo"
            value={r.otra ?? ""}
            maxLength={LARGO_OTRA}
            placeholder="Una veterinaria, una banda, un club de lectura"
            autoComplete="off"
            enterKeyHint="next"
            onChange={(e) => responder({ rubro: "otra", otra: e.target.value })}
            ref={(el) => {
              if (el && !el.dataset.visto) {
                el.dataset.visto = "1";
                el.focus({ preventScroll: true });
              }
            }}
          />
          <div className="flex items-center gap-5">
            <button type="submit" className="btn btn-primary" disabled={!r.otra?.trim()}>
              Seguir
            </button>
            <button type="button" className="taller-enlace" onClick={() => responder({ rubro: undefined, otra: undefined })}>
              Ver la lista
            </button>
          </div>
        </form>
      ) : (
        <FraseRubros onElegir={(id) => elegirRubro(id)} onAsomar={setAsomado} className="!text-[1.375rem] lg:!text-[1.9rem]" />
      );
  } else if (paso === "nombre") {
    contenido = (
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {nombre ? (
          <button type="button" className="btn btn-primary" onClick={() => listoNombre()}>
            Así se llama
          </button>
        ) : escribiendo ? null : (
          <button type="button" className="btn btn-primary" onClick={() => escenario.current?.enfocarNombre()}>
            Escribirlo en mi web
          </button>
        )}
        {nombre ? null : (
          <button type="button" className="taller-enlace" onClick={() => listoNombre(true)}>
            Todavía no tiene nombre
          </button>
        )}
      </div>
    );
  } else if (paso === "objetivo") {
    contenido = (
      <ul className="taller-lista" aria-label={preguntas.objetivo}>
        {b.rubro.objetivos.map((o) => (
          <li key={o.id}>
            <button
              type="button"
              aria-pressed={r.objetivo === o.id}
              onClick={() => {
                responder({ objetivo: o.id });
                anotarPaso("objetivo", o.id);
                setAviso(`El botón principal ahora dice ${o.boton}.`);
                seguir();
                escenario.current?.mostrar("bloque", { volver: true });
              }}
            >
              <span>Que {o.quiero}</span>
              <ArrowRight className="taller-flecha" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    );
  } else if (paso === "caracter") {
    const c = caracter;
    contenido = (
      <>
        <div role="radiogroup" aria-label={preguntas.caracter} className="taller-caracteres">
          {caracteres.map((x) => (
            <label key={x} data-activo={x === c || undefined}>
              <input type="radio" name="caracter" value={x} checked={x === c} onChange={() => alCaracter(x)} className="sr-only" />
              {textoCaracter[x].nombre}
            </label>
          ))}
        </div>
        <p className="taller-pista-texto mt-2 min-h-6">
          {probo ? textoCaracter[c].idea : (
            <>
              <span className="lg:hidden">Deslizá tu web para ver las otras tres.</span>
              <span className="max-lg:hidden">Tocá una, o arrastrá tu web hacia los costados.</span>
            </>
          )}
        </p>
        <button
          type="button"
          className="btn btn-primary mt-3 max-lg:w-full"
          onClick={() => {
            responder({ caracter: c });
            anotarPaso("caracter", c);
            seguir();
          }}
        >
          Me quedo con la {textoCaracter[c].nombre.toLowerCase()}
        </button>
      </>
    );
  } else if (paso === "canal") {
    contenido = (
      <ul className="taller-lista" aria-label={preguntas.canal}>
        {canales.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-pressed={r.canal === c.id}
              onClick={() => {
                responder({ canal: c.id });
                anotarPaso("canal", c.id);
                setAviso(c.suma);
                seguir();
                escenario.current?.mostrar("canal", { volver: true });
              }}
            >
              <span>{c.opcion}</span>
              <ArrowRight className="taller-flecha" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    );
  } else {
    contenido = (
      <>
        {porque ? <p className="t-body text-ink lg:!text-[1.1875rem]">{porque}</p> : null}
        <div className={cn("taller-final", plegado && "max-lg:hidden")}>
          <p className="t-body mt-3 text-muted">
            <span className="text-ink">Le armaríamos:</span> {partes.charAt(0).toLowerCase() + partes.slice(1)}
          </p>
          {caso ? (
            <p className="t-body mt-3 text-muted">
              <Link href={caso.href} className="link link-on text-ink" onClick={() => cerrarEncuesta()}>
                Ya lo hicimos para {caso.nombre}
              </Link>
              . {caso.porque}
            </p>
          ) : null}
          <p className="t-small mt-3 text-muted">
            Es un boceto. El diseño final lo hacemos a medida, con tus fotos y tus palabras, y el precio se cierra antes de empezar.
          </p>
          <div className="mt-5 border-t border-line pt-4">
            <p className="t-small text-muted">Tocá lo que quieras cambiar.</p>
            <FraseResumen respuestas={r} onIr={cambiar} className="frase-chica mt-1" />
          </div>
        </div>
        <AccionesFinal respuestas={r} compacto={plegado} desde="encuesta" />
      </>
    );
  }

  return createPortal(
    <div
      ref={raiz}
      className="taller"
      data-skin="tinta"
      role="dialog"
      aria-modal="true"
      aria-label="Armá tu web"
      data-paso={paso}
      data-escribiendo={escribiendo || undefined}
      data-plegado={(paso === "final" && plegado) || undefined}
      onFocusCapture={(e) => setEscribiendo((e.target as HTMLElement).matches("[data-nombre]"))}
      onBlurCapture={() => setEscribiendo(false)}
    >
      <Pista
        ref={escenario}
        respuestas={visto}
        deslizable={paso === "caracter"}
        onCaracter={alCaracter}
        edicion={edicion}
      />
      <div
        ref={muelle}
        className="taller-muelle"
        data-lenis-prevent
      >
        <div className="taller-cabeza">
          <button type="button" className="taller-control" onClick={volver}>
            <ArrowLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            <span>{paso === "rubro" ? "Volver al sitio" : "Volver"}</span>
          </button>
          {paso === "final" ? (
            <button type="button" className="taller-control lg:!hidden" aria-expanded={!plegado} onClick={() => setPlegado((p) => !p)}>
              <span>{plegado ? "Qué incluye" : "Ver la web"}</span>
              {plegado ? (
                <ChevronUp className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <ChevronDown className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          ) : null}
          <button type="button" className="taller-control ml-auto" onClick={() => window.history.back()}>
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            <span className="sr-only">Cerrar y volver al sitio. Tu web queda guardada.</span>
          </button>
        </div>
        <div className="taller-cuerpo" key={paso}>
          {paso !== "final" && paso !== "rubro" && paso !== "nombre" ? <FraseResumen respuestas={r} className="taller-frase" /> : null}
          <h2 ref={titulo} tabIndex={-1} className="taller-pregunta">
            {paso === "final" ? (b.tieneNombre ? punto(`Esta es ${b.nombre}`) : "Esta es tu web.") : preguntas[paso]}
          </h2>
          {paso === "nombre" ? <p className="taller-pista-texto">Escribilo sobre tu web, donde dice «{b.rubro.sinNombre}».</p> : null}
          <div className="mt-3 lg:mt-7">{contenido}</div>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {aviso}
      </p>
    </div>,
    document.body,
  );
}
