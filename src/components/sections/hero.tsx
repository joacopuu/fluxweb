import { PortadaViva } from "./portada-viva";

/** Palabras que suben desde una máscara, en CSS puro (no espera a JavaScript). */
function Rise({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="rise">
        {/* Arranca ya asomando, para que el titular exista desde el primer cuadro. */}
        <span style={{ "--i": from + i, "--from": "58%" } as React.CSSProperties}>{word}</span>
      </span>{" "}
    </span>
  ));
}

/**
 * La portada. En cinco segundos tiene que quedar claro qué hacemos, para quién
 * y qué tocar: el titular dice el beneficio, la oración es la primera pregunta
 * de la encuesta, y la web que asoma muestra lo que va a pasar al tocarla.
 */
export function Hero() {
  return (
    <section
      id="inicio"
      data-zone-skin="tinta"
      data-zone-wa="hero"
      className="portada relative flex min-h-svh flex-col pt-[var(--nav-h)] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-[clamp(2rem,4vw,5rem)]"
    >
      <PortadaViva>
        <h1 className="portada-titulo">
          <Rise text="Mirá tu web antes de" />
          <span className="rise">
            <span style={{ "--i": 5, "--from": "58%" } as React.CSSProperties}>
              <em>encargarla</em>.
            </span>
          </span>
        </h1>
        <p className="portada-bajada">
          Somos un estudio de diseño y desarrollo web de Córdoba.{" "}
          <span className="max-lg:hidden">
            Contanos qué tenés entre manos y te mostramos, acá mismo, cómo quedaría la tuya.
          </span>
          <span className="lg:hidden">Tocá lo tuyo y mirá cómo quedaría.</span>
        </p>
      </PortadaViva>
    </section>
  );
}
