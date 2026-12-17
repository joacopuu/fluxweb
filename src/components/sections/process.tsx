import { facts, stages } from "@/content/home";

/**
 * Cómo trabajamos, y las tres cosas que sacan el miedo a contratar. Las etapas
 * son una secuencia de verdad: por eso llevan una línea que las une.
 */
export function Process() {
  return (
    <section
      id="proceso"
      tabIndex={-1}
      data-zone-skin="tinta"
      data-zone-wa="proceso"
      className="cv py-[clamp(4.25rem,7.5vw,7.5rem)] outline-none"
      aria-labelledby="proceso-titulo"
    >
      <div className="wrap">
        <h2 id="proceso-titulo" className="t-display max-w-[15ch]">
          Sabés cuánto sale <em>antes</em> de empezar.
        </h2>

        <dl className="mt-[clamp(2rem,4vw,3.5rem)] grid gap-x-[clamp(2rem,4vw,4rem)] gap-y-7 lg:grid-cols-[1.25fr_1fr_1fr]">
          {facts.map((item) => (
            <div key={item.fact}>
              <dt className="t-sub !text-[clamp(1.35rem,2vw,1.9rem)]">{item.fact}</dt>
              <dd className="t-body mt-2 max-w-[38ch] text-muted">{item.note}</dd>
            </div>
          ))}
        </dl>

        <ol className="etapas mt-[clamp(3rem,6vw,5.5rem)]">
          {stages.map((stage) => (
            <li key={stage.name}>
              <h3 className="text-[1.25rem] font-medium leading-tight tracking-[-0.01em]">{stage.name}</h3>
              <p className="t-body mt-2 text-muted">{stage.body}</p>
              <p className="t-body mt-2">
                <span className="text-accent">Recibís:</span> {stage.get.charAt(0).toLowerCase() + stage.get.slice(1)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
