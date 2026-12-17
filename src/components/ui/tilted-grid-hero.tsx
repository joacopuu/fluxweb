"use client";

/**
 * Tilted Grid Hero, de ruixen.ui (21st.dev, @ruixen.ui/tilted-grid-hero).
 * El original sin tocar está en `_referencia/21st/tilted-grid-hero.original.tsx`.
 *
 * Qué le cambiamos para FluxWeb (ver DESIGN.md §5):
 *  - **Un solo reloj.** El original anima cada baldosa por separado. Al cambiar
 *    la velocidad o pausar, cada animación resolvía su tiempo en un cuadro
 *    distinto y las baldosas se encimaban. Acá las baldosas están quietas,
 *    pegadas a un aro, y lo único que gira es el aro: no hay dos relojes que
 *    puedan separarse.
 *  - Se puede arrastrar, con inercia, y arranca rápido hasta frenar en su
 *    velocidad de crucero.
 *  - El alto de las baldosas sale de la perspectiva: las de los costados, que
 *    se vienen encima, entran enteras en el cuadro.
 *  - Se pausa cuando sale de pantalla.
 */

import * as React from "react";
import { cn } from "@/lib/utils";

// Distancia de la cámara, en radios del cilindro. Apenas pasando el eje, para
// que los extremos se vengan encima.
const CAMERA = 1.6;

// Vueltas de ventaja en el reloj, para poder arrastrar hacia atrás sin llegar
// nunca a tiempo negativo.
const HEADROOM_LAPS = 400;

const deg = (rad: number) => (rad * 180) / Math.PI;

/**
 * Radio del cilindro, como parte del ancho, que pone el borde del cuadro a
 * `bend` radianes del arco visto desde la cámara.
 */
function arc(bend: number) {
  return (CAMERA - 1 + Math.cos(bend)) / (2 * CAMERA * Math.sin(bend));
}

/** Cuánto más grande se ve una baldosa en el borde del cuadro que en el centro. */
function edgeScale(bend: number) {
  return CAMERA / (CAMERA - 1 + Math.cos(bend));
}

/** Ancho máximo de una baldosa, como parte del ancho del cuadro. */
function maxTileWidth(width: number) {
  if (width < 640) return 0.62;
  if (width < 1100) return 0.46;
  return 0.34;
}

type Layout = { count: number; height: number; radius: number; slices: number };

function measure(width: number, height: number, aspect: number, gap: number, bend: number): Layout {
  const radius = width * arc(bend);
  // El alto que deja a las baldosas de los costados enteras dentro del cuadro.
  const fit = (height * 0.97) / edgeScale(bend);
  const wish = Math.min(fit, (maxTileWidth(width) * width) / aspect);
  const pitch = (wish * (aspect + gap / 100)) / radius;
  // El aro tiene que cerrar: entra una cantidad entera de baldosas, y la altura
  // se ajusta para que el último hueco mida lo mismo que los demás.
  let count = Math.max(3, Math.round((2 * Math.PI) / pitch));
  const heightFor = (n: number) => ((2 * Math.PI) / n) * (radius / (aspect + gap / 100));
  while (heightFor(count) > fit * 1.015) count++;
  return {
    count,
    height: +heightFor(count).toFixed(2),
    radius: +radius.toFixed(2),
    slices: width < 640 ? 10 : 14,
  };
}

export type TiltedGridImage = {
  src: string;
  /** Variantes por ancho, como en un `<img srcset>`. */
  srcSet?: string;
};

export type TiltedGridHeroProps = {
  /** Las imágenes corren en orden. Cada baldosa toma la siguiente al pasar por detrás de la cámara. */
  images: TiltedGridImage[];
  /** Segundos que tarda la fila en avanzar una baldosa. @default 4 */
  speed?: number;
  /** Ancho sobre alto de la baldosa. @default 16 / 9 */
  aspectRatio?: number;
  /** Espacio entre baldosas, en porcentaje del alto de una. @default 6 */
  gap?: number;
  /** Cuánto se curvó la fila al llegar al borde, en grados (5 a 85). @default 74 */
  curve?: number;
  /** Ancho del desvanecido en cada extremo, en porcentaje. @default 12 */
  fade?: number;
  /** Texto del cursor mientras se pasa por encima (solo puntero fino). */
  cursorLabel?: string;
};

export function TiltedGridHero({
  images,
  speed = 4,
  aspectRatio = 16 / 9,
  gap = 6,
  curve = 74,
  fade = 12,
  cursorLabel,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & TiltedGridHeroProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const bandRef = React.useRef<HTMLDivElement>(null);
  const ringRef = React.useRef<HTMLDivElement>(null);
  const bend = (Math.min(85, Math.max(5, curve)) * Math.PI) / 180;

  // Nulo hasta que el observador midió el contenedor: la fila queda oculta
  // hasta entonces, y nunca se ve un primer cuadro armado para otro tamaño.
  const [layout, setLayout] = React.useState<Layout | null>(null);
  // Qué imagen muestra cada baldosa. Cambia cuando está detrás de la cámara.
  const [items, setItems] = React.useState<number[]>([]);
  // Cuántas baldosas avanzó la fila. Sobrevive a un cambio de tamaño.
  const travelled = React.useRef(0);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!(width > 0) || !(height > 0)) return;
      const next = measure(width, height, aspectRatio, gap, bend);
      setLayout((prev) =>
        prev && prev.count === next.count && prev.height === next.height && prev.radius === next.radius ? prev : next,
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspectRatio, gap, bend]);

  const sizes = layout ? `${Math.round(layout.height * aspectRatio)}px` : "60vw";
  // Se piden todas de entrada: una baldosa cambia la suya justo antes de
  // volver a verse, tarde para empezar a cargarla ahí.
  React.useEffect(() => {
    if (!layout) return;
    for (const { src, srcSet } of images) {
      const img = new Image();
      if (srcSet) {
        img.sizes = sizes;
        img.srcset = srcSet;
      }
      img.src = src;
    }
  }, [images, layout, sizes]);

  React.useEffect(() => {
    const band = bandRef.current;
    const ring = ringRef.current;
    if (!band || !ring || !layout) return;
    const { count, radius, height } = layout;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tileMs = speed * 1000;
    const lapMs = count * tileMs;
    const pitchPx = height * (aspectRatio + gap / 100);

    // El único reloj de todo el cilindro.
    const at = (angle: number) => `translateZ(${radius}px) rotateY(${angle}deg) translateZ(${-radius}px)`;
    const clock = ring.animate([{ transform: at(0) }, { transform: at(360) }], {
      id: "cilindro",
      duration: lapMs,
      iterations: Infinity,
    });
    clock.pause();
    const now = () => Number(clock.currentTime ?? 0);
    clock.currentTime = HEADROOM_LAPS * lapMs + travelled.current * tileMs;

    const tiles = Array.from(ring.children) as HTMLElement[];
    const hidden: boolean[] = [];
    // Todo se calcula leyendo el mismo reloj: qué baldosa quedó detrás de la
    // cámara (se oculta) y cuál dio la vuelta (toma la imagen que sigue).
    const limit = deg(bend) + deg((height * aspectRatio) / radius / 2) + 14;
    const sync = () => {
      const turned = now() / tileMs - HEADROOM_LAPS * count;
      travelled.current = turned;
      const next: number[] = [];
      for (let t = 0; t < count; t++) {
        const slot = turned + t;
        const lap = Math.floor((slot + count / 2) / count);
        next.push(lap * count - t);
        const out = Math.abs((slot - lap * count) * (360 / count)) > limit;
        if (hidden[t] !== out) {
          hidden[t] = out;
          if (tiles[t]) tiles[t].style.visibility = out ? "hidden" : "visible";
        }
      }
      setItems((prev) => (prev.length === next.length && prev.every((n, i) => n === next[i]) ? prev : next));
    };
    sync();

    let onScreen = true;
    let dragging = false;
    let raf = 0;
    let intro = 0;
    let lastX = 0;
    let velocity = 0; // ms de reloj por cuadro
    const msPerPx = tileMs / Math.max(1, pitchPx);

    const run = () => {
      if (onScreen && !dragging && !reduce) clock.play();
      else clock.pause();
    };
    const shift = (ms: number) => {
      clock.currentTime = Math.max(lapMs, now() + ms);
      sync();
    };

    const keeper = window.setInterval(sync, 160);

    if (!reduce && travelled.current === 0) {
      // Arranque: llega rápido y frena hasta la velocidad de crucero.
      const started = performance.now();
      clock.playbackRate = 5;
      intro = window.setInterval(() => {
        const t = Math.min(1, (performance.now() - started) / 1700);
        clock.playbackRate = 5 - 4 * (1 - Math.pow(1 - t, 3));
        sync();
        if (t >= 1) window.clearInterval(intro);
      }, 90);
    }
    run();

    const coast = () => {
      velocity *= 0.94;
      if (Math.abs(velocity) > 0.6 && !reduce) {
        shift(velocity);
        raf = requestAnimationFrame(coast);
        return;
      }
      run();
      if (reduce) return;
      const from = performance.now();
      const resume = (time: number) => {
        const t = Math.min(1, Math.max(0, (time - from) / 700));
        clock.playbackRate = Math.max(0.02, t);
        if (t < 1 && !dragging) raf = requestAnimationFrame(resume);
      };
      raf = requestAnimationFrame(resume);
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true;
      lastX = e.clientX;
      velocity = 0;
      cancelAnimationFrame(raf);
      window.clearInterval(intro);
      clock.pause();
      band.setPointerCapture(e.pointerId);
      band.dataset.dragging = "true";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const ms = -(e.clientX - lastX) * msPerPx;
      lastX = e.clientX;
      velocity = velocity * 0.6 + ms * 0.4;
      shift(ms);
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      band.dataset.dragging = "false";
      if (band.hasPointerCapture(e.pointerId)) band.releasePointerCapture(e.pointerId);
      raf = requestAnimationFrame(coast);
    };
    band.addEventListener("pointerdown", down);
    band.addEventListener("pointermove", move);
    band.addEventListener("pointerup", up);
    band.addEventListener("pointercancel", up);

    // Fuera de pantalla no gasta batería.
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      run();
    });
    visibility.observe(band);

    return () => {
      sync();
      cancelAnimationFrame(raf);
      window.clearInterval(intro);
      window.clearInterval(keeper);
      visibility.disconnect();
      clock.cancel();
      band.removeEventListener("pointerdown", down);
      band.removeEventListener("pointermove", move);
      band.removeEventListener("pointerup", up);
      band.removeEventListener("pointercancel", up);
    };
  }, [layout, speed, aspectRatio, gap, bend]);

  const { count, height, radius, slices } = layout ?? { count: 0, height: 0, radius: 0, slices: 0 };
  const px = (n: number) => `${+n.toFixed(3)}px`;
  // Hasta el eje, girar, y volver: una caja queda sobre el cilindro en el
  // ángulo que le da rotateY.
  const turn = (angle: number) =>
    `translateZ(${px(radius)}) rotateY(${+angle.toFixed(4)}deg) translateZ(${px(-radius)})`;
  const width = height * aspectRatio;
  const share = slices ? width / slices : 0;
  const mask = `linear-gradient(90deg,transparent,#000 ${fade}%,#000 ${100 - fade}%,transparent)`;

  return (
    <div ref={ref} data-cilindro className={cn("relative overflow-hidden", className)} {...props}>
      <div
        ref={bandRef}
        aria-hidden
        data-cursor={cursorLabel}
        className="absolute inset-0 cursor-grab touch-pan-y select-none transition-opacity duration-700 data-[dragging=true]:cursor-grabbing"
        style={{
          opacity: layout ? 1 : 0,
          perspective: px(radius * CAMERA),
          perspectiveOrigin: "50% 50%",
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        <div
          ref={ringRef}
          className="pointer-events-none absolute left-1/2 top-1/2"
          style={{
            width: px(width),
            height: px(height),
            marginLeft: px(-width / 2),
            marginTop: px(-height / 2),
            transformStyle: "preserve-3d",
          }}
        >
          {Array.from({ length: count }, (_, t) => {
            const total = Math.max(images.length, 1);
            const img = images[(((items[t] ?? -t) % total) + total) % total];
            return (
              <div
                key={t}
                data-baldosa={t}
                className="absolute inset-0"
                style={{ transformStyle: "preserve-3d", transform: turn((t * 360) / count) }}
              >
                {/* Una caja CSS no se dobla: cada baldosa se corta en tiras
                    verticales, cada una una faceta plana del cilindro. */}
                {Array.from({ length: slices }, (_, k) => (
                  <div
                    key={k}
                    className={cn(
                      "absolute top-0 overflow-hidden bg-raise",
                      k === 0 && "rounded-l-[10px]",
                      k === slices - 1 && "rounded-r-[10px]",
                    )}
                    style={{
                      left: px((width - share) / 2),
                      // Un píxel más ancha que su parte, para que no se abra
                      // una línea entre facetas.
                      width: px(k === slices - 1 ? share : share + 1),
                      height: px(height),
                      transform: turn(deg((width / 2 - (k + 0.5) * share) / radius)),
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                    }}
                  >
                    {img ? (
                      /* next/image no aplica: la misma imagen se pinta en tiras
                         desplazadas. Van pre-optimizadas en WebP. */
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img.src}
                        srcSet={img.srcSet}
                        sizes={img.srcSet ? sizes : undefined}
                        alt=""
                        draggable={false}
                        decoding="async"
                        className="absolute top-0 max-w-none object-cover"
                        style={{ left: px(-k * share), width: px(width), height: px(height) }}
                      />
                    ) : null}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
