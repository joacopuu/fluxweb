import { expect, test } from "@playwright/test";
import { caracteres, paletas, rubrosConEscena } from "../src/lib/boceto/paletas";
import { canales, rubros } from "../src/content/rubros";

const luz = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

test("las 28 paletas se leen (AA)", () => {
  for (const r of rubrosConEscena)
    for (const c of caracteres) {
      const p = paletas[r][c];
      expect(contraste(p.tinta, p.fondo), `${r} ${c}: texto`).toBeGreaterThanOrEqual(4.5);
      expect(contraste(p.sobre, p.acento), `${r} ${c}: botón`).toBeGreaterThanOrEqual(4.5);
      expect(contraste(p.tinta, p.suave), `${r} ${c}: texto sobre el suave`).toBeGreaterThanOrEqual(4.5);
    }
});

const nombres = [
  "Jo",
  "Inmobiliaria Constitucionalísima",
  "Estudio Jurídico Fernández, Núñez & Asociados S.",
  "ÑANDÚ 100% ¿Sí? ¡Sí!",
  "Electroencefalografista",
];

for (const rubro of [...rubrosConEscena, "otra"] as const) {
  test(`${rubro}: nada se sale, en ningún carácter ni objetivo`, async ({ page }) => {
    test.setTimeout(150_000);
    const base = rubro === "otra" ? rubros.estudio : rubros[rubro];
    let i = 0;
    for (const ancho of [320, 768, 1280]) {
      await page.setViewportSize({ width: ancho, height: 700 });
      for (const c of caracteres)
        for (const o of rubro === "otra" ? (["consultar", "encontrar"] as const) : base.objetivos.map((x) => x.id)) {
          const n = nombres[i++ % nombres.length];
          const d = canales[i % canales.length].id;
          await page.goto("about:blank");
          await page.goto(
            `/boceto#r=${rubro}${rubro === "otra" ? `&o=${encodeURIComponent("una banda de cumbia electrónica")}` : ""}&n=${encodeURIComponent(n)}&q=${o}&c=${c}&d=${d}`,
          );
          await page.locator(".ver-boceto .bo").waitFor();
          await page.evaluate(() => document.fonts.ready);
          const afuera = await page.evaluate(() => {
            const W = document.documentElement.clientWidth;
            const malos = [
              ...document.querySelectorAll<HTMLElement>(".bo h2, .bo h3, .bo p, .bo button, .bo .bo-nombre, .bo summary, .bo strong"),
            ].filter((e) => {
              if (e.closest(".bo-cinta, [aria-hidden], .sr-only, .bo-exclusiva .bo-piezas ul")) return false;
              const r = e.getBoundingClientRect();
              return r.width > 0 && (r.right > W + 1 || r.left < -1 || e.scrollWidth > e.clientWidth + 2);
            });
            return {
              malos: malos.map((e) => `${e.className || e.tagName}: ${e.textContent?.slice(0, 30)}`),
              scroll: document.documentElement.scrollWidth - W,
            };
          });
          expect.soft(afuera, `${ancho}px ${c} ${o} «${n}»`).toEqual({ malos: [], scroll: 0 });
        }
    }
  });
}

for (const width of [320, 390, 768, 1010, 1440])
  test(`ninguna palabra del nombre se parte al medio, a ${width}`, async ({ page }) => {
    test.setTimeout(240_000);
    const casos = [
      ...Object.values(rubros).flatMap((r) => [
        [r.id, ""],
        [r.id, r.ejemploNombre],
      ]),
      ["otra", "Los Amigos del Ajedrez"],
      ["marca", "Wimbledon Mammoth"],
      ["comercio", "Ferretería Illimani"],
    ];
    await page.setViewportSize({ width, height: 730 });
    for (const [r, n] of casos)
      for (const c of caracteres) {
        await page.goto("about:blank");
        await page.goto(`/boceto#r=${r}&n=${encodeURIComponent(n)}&c=${c}`);
        await page.locator(".ver-boceto .bo").waitFor();
        await page.evaluate(() => document.fonts.ready);
        const partidas = await page.evaluate(() =>
          [...document.querySelectorAll(".bo-nombre, .bo-cierre-nombre")].flatMap((el) => {
            const nodo = [...el.childNodes].find((x) => x.nodeType === 3)!;
            const texto = nodo.textContent!;
            return [...texto.matchAll(/\S+/g)]
              .filter((m) => {
                const rango = document.createRange();
                rango.setStart(nodo, m.index);
                rango.setEnd(nodo, m.index + m[0].length);
                return new Set([...rango.getClientRects()].map((q) => Math.round(q.top))).size > 1;
              })
              .map((m) => `${el.className}: ${m[0]}`);
          }),
        );
        expect.soft(partidas, `${width}px ${r} ${c} «${n}»`).toEqual([]);
      }
  });
