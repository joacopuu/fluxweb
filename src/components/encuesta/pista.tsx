"use client";

import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { animate, type AnimationPlaybackControls } from "motion/react";
import { Boceto } from "@/components/boceto/boceto";
import { armarBoceto, type Respuestas } from "@/lib/boceto/estado";
import { caracteres, type Caracter } from "@/lib/boceto/paletas";

const reducido = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export type Escenario = {
  /** Lleva una parte del boceto a la vista. `volver` la muestra un momento y regresa arriba. */
  mostrar: (parte: string, opciones?: { volver?: boolean }) => void;
  arriba: () => void;
  enfocarNombre: () => void;
};

/**
 * Donde se ve la web. Una página sola, salvo en «¿Cómo la sentís?»: ahí las
 * cuatro versiones están una al lado de la otra y se recorren con el dedo.
 *
 * Mientras el dedo está apoyado, la página está pegada a él. Al soltar, un
 * resorte la termina de llevar con la velocidad que traía. Se puede volver a
 * agarrar en cualquier momento.
 */
export function Pista({
  ref,
  respuestas,
  deslizable,
  onCaracter,
  edicion,
}: {
  ref: Ref<Escenario>;
  respuestas: Respuestas;
  deslizable: boolean;
  onCaracter: (c: Caracter) => void;
  edicion?: { valor: string; onCambio: (v: string) => void; onListo: () => void; etiqueta: string };
}) {
  const caja = useRef<HTMLDivElement>(null);
  const riel = useRef<HTMLDivElement>(null);
  const x = useRef(0);
  const anima = useRef<AnimationPlaybackControls | null>(null);
  const recorrido = useRef<AnimationPlaybackControls | null>(null);
  const actual = respuestas.caracter ?? "sobria";
  const indice = caracteres.indexOf(actual);
  const indiceRef = useRef(indice);
  // Cuánto estaba scrolleada la página al empezar a deslizar: las vecinas se
  // acomodan ahí para que su portada quede a la vista.
  const [corrida, setCorrida] = useState(0);

  const poner = useCallback((valor: number) => {
    x.current = valor;
    if (riel.current) riel.current.style.transform = `translate3d(${valor}px,0,0)`;
  }, []);

  const asentar = useCallback(
    (i: number, velocidad = 0) => {
      const ancho = caja.current?.clientWidth ?? 0;
      anima.current?.stop();
      if (reducido()) return poner(-i * ancho);
      anima.current = animate(x.current, -i * ancho, {
        type: "spring",
        duration: 0.5,
        bounce: velocidad ? 0.14 : 0,
        velocity: velocidad,
        onUpdate: poner,
      });
    },
    [poner],
  );

  // Cambió desde los botones o el teclado: la pista acompaña.
  useEffect(() => {
    if (indiceRef.current === indice) return;
    indiceRef.current = indice;
    if (deslizable) asentar(indice);
    else poner(-indice * (caja.current?.clientWidth ?? 0));
  }, [indice, deslizable, asentar, poner]);

  useLayoutEffect(() => {
    const el = caja.current;
    if (!el) return;
    let ancho = 0;
    const ubicar = () => {
      // Solo el ancho importa: el alto cambia con la barra del navegador.
      if (el.clientWidth === ancho) return;
      ancho = el.clientWidth;
      anima.current?.stop();
      poner(-indiceRef.current * el.clientWidth);
    };
    ubicar();
    const ro = new ResizeObserver(ubicar);
    ro.observe(el);
    return () => ro.disconnect();
  }, [poner]);

  const frenarRecorrido = () => {
    recorrido.current?.stop();
    recorrido.current = null;
  };

  const llevar = useCallback((destino: number, duracion = 0.9, demora = 0) => {
    const el = caja.current;
    if (!el) return;
    recorrido.current?.stop();
    if (reducido()) {
      el.scrollTop = destino;
      return;
    }
    recorrido.current = animate(el.scrollTop, destino, {
      duration: duracion,
      delay: demora,
      ease: [0.77, 0, 0.175, 1],
      onUpdate: (v) => (el.scrollTop = v),
    });
    return recorrido.current;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      mostrar(parte, { volver } = {}) {
        // Espera a que React haya dibujado la parte nueva.
        requestAnimationFrame(() => {
          const el = caja.current;
          const pieza = el?.querySelector<HTMLElement>(`[data-activa] [data-parte="${parte}"]`);
          if (!el || !pieza) return;
          const visible = el.clientHeight - (parseFloat(getComputedStyle(el).getPropertyValue("--dock")) || 0);
          const arriba = pieza.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;
          const destino = Math.max(0, arriba - Math.max(0, (visible - pieza.offsetHeight) / 2));
          const ida = llevar(destino);
          if (volver) void ida?.finished.then(() => {
            if (recorrido.current === ida) llevar(0, 0.8, 0.9);
          });
        });
      },
      arriba() {
        llevar(0, 0.6);
      },
      enfocarNombre() {
        const campo = caja.current?.querySelector<HTMLTextAreaElement>("[data-activa] [data-nombre]");
        if (!campo) return;
        campo.focus({ preventScroll: true });
        campo.setSelectionRange(campo.value.length, campo.value.length);
        // Con el teclado abierto queda poco lugar: el nombre tiene que verse.
        const ver = () => {
          const el = caja.current;
          if (!el) return;
          const dock = parseFloat(getComputedStyle(el).getPropertyValue("--dock")) || 0;
          const r = campo.getBoundingClientRect();
          const c = el.getBoundingClientRect();
          const libre = c.bottom - dock;
          if (r.top < c.top + 8) el.scrollTop += r.top - c.top - 24;
          else if (r.bottom > libre - 8) el.scrollTop += Math.min(r.bottom - libre + 24, r.top - c.top - 24);
        };
        ver();
        window.setTimeout(ver, 350);
      },
    }),
    [llevar],
  );

  /* ── el dedo ───────────────────────────────────────────────── */
  useEffect(() => {
    const el = caja.current;
    if (!el || !deslizable) return;
    let id: number | null = null;
    let tomado = false;
    let x0 = 0;
    let y0 = 0;
    let base = 0;
    let historia: { t: number; x: number }[] = [];

    const bajar = (e: PointerEvent) => {
      frenarRecorrido();
      if (e.pointerType === "mouse" && e.button !== 0) return;
      // Un segundo dedo no se lleva la página.
      if (id !== null) return;
      if ((e.target as Element).closest("input, textarea")) return;
      id = e.pointerId;
      tomado = false;
      x0 = e.clientX;
      y0 = e.clientY;
      base = x.current;
      historia = [{ t: e.timeStamp, x: e.clientX }];
    };
    const mover = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      const dy = e.clientY - y0;
      if (!tomado) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        tomado = true;
        anima.current?.stop();
        // Se agarra desde donde está ahora, aunque venga en movimiento.
        base = x.current - dx;
        setCorrida(el.scrollTop);
        el.setPointerCapture(e.pointerId);
        el.dataset.arrastrando = "true";
      }
      const ancho = el.clientWidth;
      const min = -(caracteres.length - 1) * ancho;
      let nx = base + dx;
      // En las puntas resiste en lugar de frenar en seco.
      if (nx > 0) nx = (nx * ancho * 0.55) / (ancho + 0.55 * nx);
      if (nx < min) {
        const o = min - nx;
        nx = min - (o * ancho * 0.55) / (ancho + 0.55 * o);
      }
      poner(nx);
      historia.push({ t: e.timeStamp, x: e.clientX });
      if (historia.length > 6) historia.shift();
    };
    const soltar = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      delete el.dataset.arrastrando;
      if (!tomado) return;
      const a = historia[0];
      const b = historia[historia.length - 1];
      const v = e.timeStamp - b.t > 80 ? 0 : ((b.x - a.x) / Math.max(1, b.t - a.t)) * 1000;
      const ancho = el.clientWidth;
      const previo = indiceRef.current;
      const proyectado = Math.round(-(x.current + v * 0.16) / ancho);
      const i = Math.min(caracteres.length - 1, Math.max(0, Math.min(previo + 1, Math.max(previo - 1, proyectado))));
      indiceRef.current = i;
      if (i !== previo) {
        // La nueva arranca desde arriba, y en pantalla no se nota el cambio.
        el.scrollTop = 0;
        setCorrida(0);
        onCaracter(caracteres[i]);
      }
      asentar(i, v);
    };
    // Un arrastre no es un toque.
    const clic = (e: MouseEvent) => {
      if (!tomado) return;
      tomado = false;
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener("pointerdown", bajar);
    el.addEventListener("pointermove", mover);
    // En la ventana: se puede soltar afuera de la web antes de haberla agarrado.
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    el.addEventListener("click", clic, true);
    return () => {
      el.removeEventListener("pointerdown", bajar);
      el.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
      el.removeEventListener("click", clic, true);
    };
  }, [deslizable, onCaracter, asentar, poner]);

  // Al entrar a la pregunta, la pista se asoma una vez: muestra que hay más al
  // costado sin tener que explicarlo.
  useEffect(() => {
    if (!deslizable || reducido()) return;
    const ancho = caja.current?.clientWidth ?? 0;
    const lado = indiceRef.current === caracteres.length - 1 ? 1 : -1;
    const base = -indiceRef.current * ancho;
    const timer = window.setTimeout(() => {
      if (Math.abs(x.current - base) > 1) return;
      anima.current = animate(base, [base, base + lado * Math.min(64, ancho * 0.14), base], {
        duration: 1,
        ease: [0.77, 0, 0.175, 1],
        onUpdate: poner,
      });
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [deslizable, poner]);

  return (
    <div
      ref={caja}
      className="taller-escenario"
      data-deslizable={deslizable || undefined}
      onWheel={frenarRecorrido}
      onTouchMove={frenarRecorrido}
    >
      <div ref={riel} className="taller-riel">
        {caracteres.map((c, i) => {
          const activa = c === actual;
          if (!activa && !deslizable) return null;
          return (
            <div
              key={c}
              data-activa={activa || undefined}
              className="taller-hoja"
              style={{ left: `${i * 100}%`, ...(activa ? {} : { position: "absolute", top: corrida }) }}
            >
              <Boceto
                datos={armarBoceto({ ...respuestas, caracter: c })}
                edicion={activa ? edicion : undefined}
                recorte={activa ? undefined : "portada"}
                quieto={!activa}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
