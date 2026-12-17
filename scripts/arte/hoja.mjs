/** Hoja de contacto de las escenas: node scripts/arte/hoja.mjs [carpeta] [rubro ...] */
import { existsSync } from "node:fs";
import sharp from "sharp";
import { caracteres, paletas, rubrosConEscena } from "../../src/lib/boceto/paletas.ts";

const [dir = ".pruebas/arte", ...only] = process.argv.slice(2);
const H = Number(process.env.H ?? 260);
const cells = [];
let y = 0;
let W = 0;
for (const r of only.length ? only : rubrosConEscena) {
  for (const c of caracteres) {
    let x = 0;
    for (const p of ["alta", "ancha", "1", "2", "3"]) {
      const f = `${dir}/${r}/${c}-${p}.webp`;
      if (!existsSync(f)) continue;
      const input = await sharp(f).resize({ height: H }).flatten({ background: paletas[r][c].fondo }).png().toBuffer();
      cells.push({ input, left: x, top: y });
      x += (await sharp(input).metadata()).width + 10;
    }
    W = Math.max(W, x);
    y += H + 10;
  }
}
await sharp({ create: { width: W, height: y, channels: 3, background: "#777" } })
  .composite(cells)
  .jpeg({ quality: 84 })
  .toFile(`.pruebas/arte-${only.join("-") || "todo"}.jpg`);
