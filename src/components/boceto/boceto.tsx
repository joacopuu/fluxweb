"use client";

import { memo, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { WhatsAppGlyph } from "@/components/brand/mark";
import type { Bloque, CanalId } from "@/content/rubros";
import { LARGO_NOMBRE, type Boceto as Datos } from "@/lib/boceto/estado";
import { cn } from "@/lib/utils";
import { fuentesBoceto } from "./fuentes";
import "./boceto.css";

/**
 * La web de muestra. Es una página de verdad, no un dibujo: responde al ancho
 * de su contenedor (container queries), así que la misma pieza se ve como
 * celular en un celular y como escritorio en un escritorio.
 *
 * Cada carácter tiene su propia composición de portada (más abajo) y su propia
 * manera de resolver las secciones (`boceto.css`).
 */

type Edicion = {
  valor: string;
  onCambio: (valor: string) => void;
  onListo: () => void;
  etiqueta: string;
};

type Props = {
  datos: Datos;
  /** El nombre se escribe sobre el titular. */
  edicion?: Edicion;
  /** `portada` dibuja solo la primera pantalla: para las vistas chicas. */
  recorte?: "portada";
  /** Con movimiento de entrada. */
  entra?: boolean;
  /** Decorativo: no se puede tocar ni lo leen los lectores de pantalla. */
  quieto?: boolean;
  /** La imagen de la portada es lo primero que se ve: se pide ya. */
  prioridad?: boolean;
  className?: string;
};

/* ── piezas chicas ───────────────────────────────────────────── */

function Escena({
  datos,
  pieza,
  alt = "",
  sizes = "(min-width: 900px) 50vw, 100vw",
  className,
  prioridad,
}: {
  datos: Datos;
  pieza: "alta" | "ancha" | "1" | "2" | "3";
  alt?: string;
  sizes?: string;
  className?: string;
  prioridad?: boolean;
}) {
  const base = `/boceto/${datos.escena}/${datos.caracter}-${pieza}`;
  const [chica, grande, alto] = pieza === "alta" ? [640, 1120, 1400] : pieza === "ancha" ? [960, 1760, 1100] : [400, 720, 720];
  return (
    // next/image no aplica: son escenas propias, ya optimizadas en dos tamaños.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${base}.webp`}
      srcSet={`${base}-s.webp ${chica}w, ${base}.webp ${grande}w`}
      sizes={sizes}
      width={grande}
      height={alto}
      alt={alt}
      loading={prioridad ? "eager" : "lazy"}
      fetchPriority={prioridad ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={cn("bo-img", className)}
    />
  );
}

/** Cuánto ocupa una palabra, contando que una «m» es ancha y una «i» no. */
function ancho(palabra: string) {
  let total = 0;
  for (const c of palabra)
    total += /[mwMW@%&]/.test(c) ? 1.42 : /[ijlftrI.,'’:;!|]/.test(c) ? 0.68 : /[\p{Lu}0-9]/u.test(c) ? 1.14 : 1;
  return total;
}

/** Las medidas del nombre, para que la palabra más larga entre siempre. */
function medidas(texto: string, caracter: Datos["caracter"]) {
  const palabras = texto.split(/\s+/).filter(Boolean);
  const mayus = texto.toLocaleUpperCase("es-AR");
  // La atrevida va toda en mayúsculas.
  const medir = caracter === "atrevida" ? mayus.split(/\s+/).filter(Boolean) : palabras;
  return {
    style: {
      "--largo": Math.max(4, ...medir.map(ancho)).toFixed(2),
      "--palabras": Math.max(1, palabras.length),
    } as CSSProperties,
    // Una tilde en la segunda línea choca con la de arriba: se abre el interlineado.
    tildes: palabras.length > 1 && /[ÁÉÍÓÚÜÑ]/.test(mayus) ? "" : undefined,
  };
}

/**
 * El nombre. En modo edición hay un campo transparente exactamente encima del
 * titular, con la misma tipografía y los mismos cortes de línea: se escribe
 * sobre la web, no en un formulario al costado.
 */
function Nombre({ datos, edicion }: { datos: Datos; edicion?: Edicion }) {
  const texto = edicion ? edicion.valor : datos.nombre;
  const visible = texto || datos.rubro.sinNombre;
  const { style, tildes } = medidas(visible, datos.caracter);
  if (!edicion) {
    return (
      <p className="bo-nombre" style={style} data-tildes={tildes}>
        {visible}
      </p>
    );
  }
  return (
    <div className="bo-nombre bo-editable" style={style} data-tildes={tildes} data-vacio={texto === "" || undefined}>
      <span aria-hidden="true">
        {visible}
        {/* Un espacio al final también ocupa lugar. */}
        {"\u200b"}
      </span>
      <textarea
        data-nombre
        aria-label={edicion.etiqueta}
        value={edicion.valor}
        maxLength={LARGO_NOMBRE}
        rows={1}
        autoComplete="organization"
        autoCapitalize="words"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        onChange={(e) => edicion.onCambio(e.target.value.replace(/\n/g, " "))}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            edicion.onListo();
          }
        }}
      />
    </div>
  );
}

function Boton({ children, onClick, secundario }: { children: ReactNode; onClick?: () => void; secundario?: boolean }) {
  return (
    <button type="button" className={cn("bo-boton", secundario && "bo-boton-2")} onClick={onClick} data-boton={!secundario || undefined}>
      <span>{children}</span>
    </button>
  );
}

/* ── portadas: una por carácter ──────────────────────────────── */

function Portada({ datos, edicion, ir, prioridad }: { datos: Datos; edicion?: Edicion; ir: () => void; prioridad?: boolean }) {
  const { rubro, objetivo, caracter, recortada } = datos;
  const nombre = <Nombre datos={datos} edicion={edicion} />;
  const boton = <Boton onClick={ir}>{objetivo.boton}</Boton>;
  const linea = <p className="bo-linea">{rubro.linea[caracter]}</p>;

  if (caracter === "sobria") {
    return (
      <header className="bo-portada" data-parte="portada">
        <div className="bo-texto">
          {nombre}
          {linea}
          {boton}
        </div>
        <div className="bo-foto">
          <Escena datos={datos} pieza="alta" />
        </div>
      </header>
    );
  }
  if (caracter === "calida") {
    return (
      <header className="bo-portada" data-parte="portada">
        {nombre}
        <div className="bo-arco">
          <div className="bo-foto">
            <Escena datos={datos} pieza="alta" prioridad={prioridad} />
          </div>
          <div className="bo-redondo" aria-hidden="true">
            <Escena datos={datos} pieza="1" sizes="30vw" />
          </div>
        </div>
        <div className="bo-pie">
          {linea}
          {boton}
        </div>
      </header>
    );
  }
  if (caracter === "atrevida") {
    return (
      <header className={cn("bo-portada", recortada ? "bo-con-objeto" : "bo-con-fondo")} data-parte="portada">
        {recortada ? null : (
          <div className="bo-foto">
            <Escena datos={datos} pieza="alta" className="bo-angosto" />
            <Escena datos={datos} pieza="ancha" className="bo-ancho" sizes="70vw" />
          </div>
        )}
        {nombre}
        {recortada ? (
          <div className="bo-objeto">
            <Escena datos={datos} pieza="alta" />
          </div>
        ) : null}
        <div className="bo-cinta" aria-hidden="true">
          <div>
            {Array.from({ length: 8 }, (_, i) => (
              <span key={i}>{rubro.linea.atrevida}</span>
            ))}
          </div>
        </div>
        <p className="sr-only">{rubro.linea.atrevida}</p>
        {boton}
      </header>
    );
  }
  return (
    <header className="bo-portada" data-parte="portada">
      <div className="bo-foto">
        <Escena datos={datos} pieza="alta" className="bo-angosto" />
        <Escena datos={datos} pieza="ancha" className="bo-ancho" sizes="70vw" />
      </div>
      <div className="bo-texto">
        {nombre}
        {linea}
        {boton}
      </div>
    </header>
  );
}

/* ── secciones ───────────────────────────────────────────────── */

const dias = [
  ["lun", "Lunes"],
  ["mar", "Martes"],
  ["mié", "Miércoles"],
  ["jue", "Jueves"],
  ["vie", "Viernes"],
] as const;
// Horas libres por día: cada día tiene las suyas, como en una agenda de verdad.
const horas = [
  ["9:00", "11:30", "16:00", "18:30"],
  ["10:00", "12:00", "15:30", "19:00"],
  ["9:30", "11:00", "17:00", "18:00"],
  ["10:30", "14:00", "16:30", "17:30"],
  ["9:00", "10:30", "13:00", "16:00"],
];

function Turnos({ titulo, servicios, boton }: { titulo: string; servicios: string[]; boton: string }) {
  const [servicio, setServicio] = useState(0);
  const [dia, setDia] = useState(3);
  const [hora, setHora] = useState(3);
  return (
    <>
      <h2>{titulo}</h2>
      <div className="bo-agenda">
        <div className="bo-servicios" role="group" aria-label="Qué querés reservar">
          {servicios.map((s, i) => (
            <button key={s} type="button" aria-pressed={i === servicio} onClick={() => setServicio(i)}>
              {s}
            </button>
          ))}
        </div>
        <div className="bo-dias" role="group" aria-label="Día">
          {dias.map(([corto, largo], i) => (
            <button key={corto} type="button" aria-pressed={i === dia} aria-label={largo} onClick={() => setDia(i)}>
              {corto}
            </button>
          ))}
        </div>
        <div className="bo-horas" role="group" aria-label="Horario">
          {horas[dia].map((h, i) => (
            <button key={h} type="button" aria-pressed={i === hora} onClick={() => setHora(i)}>
              {h}
            </button>
          ))}
        </div>
        <Boton secundario>
          {boton}: {dias[dia][1].toLowerCase()} {horas[dia][hora]}
        </Boton>
      </div>
    </>
  );
}

/** Un plano dibujado: manzanas, una diagonal, una plaza y el lugar marcado. */
function Plano() {
  const manzanas: [number, number, number, number][] = [];
  for (let x = 0; x < 7; x++)
    for (let y = 0; y < 5; y++) {
      if ((x === 2 && y === 1) || (x === 4 && y === 2)) continue;
      manzanas.push([x * 62 - 12, y * 62 - 14, 52, 52]);
    }
  return (
    <svg className="bo-plano" viewBox="0 0 400 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g transform="rotate(-9 200 135) translate(-6 -6)">
        {manzanas.map(([x, y, w, h]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} className="bo-manzana" />
        ))}
        <rect x={112} y={48} width={52} height={52} rx={26} className="bo-plaza" />
        <path d="M-40 300 L230 -40" className="bo-diagonal" />
        <path d="M-20 168 H480" className="bo-avenida" />
      </g>
      <g className="bo-marca" transform="translate(262 128)">
        <circle r="30" className="bo-marca-halo" />
        <circle r="9" />
      </g>
    </svg>
  );
}

function BloqueObjetivo({ bloque, boton }: { bloque: Bloque; boton: string }) {
  switch (bloque.tipo) {
    case "pasos":
      return (
        <>
          <h2>{bloque.titulo}</h2>
          <ol className="bo-pasos">
            {bloque.pasos.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
          <Boton secundario>{boton}</Boton>
        </>
      );
    case "turnos":
      return <Turnos titulo={bloque.titulo} servicios={bloque.servicios} boton={boton} />;
    case "mensaje":
      return (
        <>
          <h2>{bloque.titulo}</h2>
          <blockquote className="bo-escrito">{bloque.mensaje}</blockquote>
          <Boton secundario>
            <WhatsAppGlyph className="bo-wa" /> {boton}
          </Boton>
        </>
      );
    case "indice":
      return (
        <>
          <h2>{bloque.titulo}</h2>
          <ul className="bo-indice">
            {bloque.lista.map(([a, c]) => (
              <li key={a}>
                <strong>{a}</strong>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </>
      );
    case "mapa":
      return (
        <>
          <Plano />
          <div className="bo-donde">
            <h2>{bloque.titulo}</h2>
            <p>{bloque.texto}</p>
            <Boton secundario>{boton}</Boton>
          </div>
        </>
      );
  }
}

const usuario = (nombre: string) =>
  `@${nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 22) || "tunombre"}`;

function PiezaCanal({ datos, canal }: { datos: Datos; canal: CanalId }) {
  const { rubro, objetivo } = datos;
  // Si el mapa ya está puesto por el objetivo, no se repite.
  const tipo = canal === "ninguno" && objetivo.id === "encontrar" ? "recomendacion" : canal;
  if (tipo === "instagram")
    return (
      <section className="bo-canal bo-insta" data-parte="canal">
        <h2>{usuario(datos.nombre)}</h2>
        <p>Lo último que subimos</p>
        <div className="bo-grilla">
          {(["1", "3", "2", "alta"] as const).map((p) => (
            <Escena key={p} datos={datos} pieza={p} sizes="25vw" />
          ))}
        </div>
      </section>
    );
  if (tipo === "portales") {
    const pieza = rubro.piezas.lista[1];
    return (
      <section className="bo-canal bo-ficha" data-parte="canal">
        <Escena datos={datos} pieza="2" />
        <div>
          <h2>{pieza.nombre}</h2>
          <p>{pieza.detalle}</p>
          <Boton secundario>
            <WhatsAppGlyph className="bo-wa" /> Preguntar por esta
          </Boton>
          <small>El mensaje sale con el nombre ya puesto.</small>
        </div>
      </section>
    );
  }
  if (tipo === "web")
    return (
      <section className="bo-canal bo-preguntas" data-parte="canal">
        <h2>Lo que siempre nos preguntan</h2>
        <div>
          {rubro.preguntas.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    );
  if (tipo === "ninguno")
    return (
      <section className="bo-canal bo-mapa" data-parte="canal">
        <Plano />
        <div className="bo-donde">
          <h2>Dónde y cuándo</h2>
          <p>De lunes a sábados. Escribinos antes de venir y te esperamos.</p>
        </div>
      </section>
    );
  return (
    <section className="bo-canal bo-quien" data-parte="canal">
      <Escena datos={datos} pieza="3" sizes="40vw" />
      <div>
        <h2>{rubro.quien.titulo}</h2>
        <p>{rubro.quien.texto}</p>
        <p className="bo-firma">{datos.nombre}</p>
      </div>
    </section>
  );
}

/* ── la página ───────────────────────────────────────────────── */

export const Boceto = memo(function Boceto({ datos, edicion, recorte, entra, quieto, prioridad, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const { rubro, objetivo, caracter, paleta, canal } = datos;

  const ir = () => {
    const destino = ref.current?.querySelector<HTMLElement>('[data-parte="bloque"]');
    destino?.scrollIntoView({
      block: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  const piezas = (
    <section className="bo-piezas" data-parte="piezas" aria-labelledby={`${id}-piezas`}>
      <h2 id={`${id}-piezas`}>{rubro.piezas.titulo}</h2>
      <ul>
        {rubro.piezas.lista.map((p, i) => (
          <li key={p.nombre}>
            <div className="bo-marco-pieza">
              <Escena datos={datos} pieza={String(i + 1) as "1" | "2" | "3"} sizes="(min-width: 900px) 25vw, 70vw" />
            </div>
            <h3>{p.nombre}</h3>
            <p>{p.detalle}</p>
          </li>
        ))}
      </ul>
    </section>
  );
  const bloque = (
    <section className={cn("bo-bloque", objetivo.bloque.tipo === "mapa" && "bo-mapa")} data-parte="bloque">
      <BloqueObjetivo bloque={objetivo.bloque} boton={objetivo.boton} />
    </section>
  );
  const cierre = medidas(datos.nombre, caracter);
  // Si lo importante es reservar o llegar, eso va primero.
  const primero = objetivo.id === "turno" || objetivo.id === "encontrar";

  return (
    <div className={cn("bo-marco", fuentesBoceto, className)} inert={quieto || undefined} aria-hidden={quieto || undefined}>
      <div
        ref={ref}
        className={`bo bo-${caracter}`}
        data-escena={datos.escena}
        data-entra={entra || undefined}
        style={
          {
            "--f": paleta.fondo,
            "--t": paleta.tinta,
            "--a": paleta.acento,
            "--s": paleta.sobre,
            "--u": paleta.suave,
            "--h": paleta.hondo,
          } as CSSProperties
        }
      >
        <div className="bo-barra">
          <span className="bo-logo">{rubro.que}</span>
          <span className="bo-menu" aria-hidden="true">
            Menú
          </span>
          <ul aria-hidden="true">
            {rubro.menu.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
        <Portada datos={datos} edicion={edicion} ir={ir} prioridad={prioridad} />
        {recorte === "portada" ? null : (
          <>
            {primero ? bloque : piezas}
            {primero ? piezas : bloque}
            <section className="bo-dicho" data-parte="dicho">
              <p>{rubro.dicho}</p>
            </section>
            {canal ? <PiezaCanal key={canal} datos={datos} canal={canal} /> : null}
            <footer className="bo-cierre" data-parte="cierre">
              <p className="bo-cierre-nombre" style={cierre.style} data-tildes={cierre.tildes}>
                {datos.nombre}
              </p>
              <Boton secundario>{objetivo.boton}</Boton>
              <p className="bo-nota">Boceto de muestra. Los textos y las imágenes son de ejemplo.</p>
            </footer>
          </>
        )}
      </div>
    </div>
  );
});
