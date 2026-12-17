/**
 * Las baldosas 01, 05 y 07 del cilindro se capturaron con el canal de la barra
 * de scroll a la vista: una franja crema en el borde derecho, debajo de la
 * barra del navegador. Este script la detecta, la recorta y estira el resto
 * los pocos píxeles que faltan. Se puede volver a correr sin efecto.
 */
import sharp from "sharp";
import { readFile, writeFile } from "node:fs/promises";

const BAR = 36; // alto de la barra del navegador horneada, a 1120 px de ancho

for (let i = 1; i <= 10; i++) {
  const n = String(i).padStart(2, "0");
  const file = `public/work/cilindro/${n}.webp`;
  const input = await readFile(file);
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const column = (x) => {
    let min = 255, max = 0, sum = 0, count = 0;
    for (let y = BAR + 6; y < H - 4; y += 3) {
      const k = (y * W + x) * C;
      const v = (data[k] + data[k + 1] + data[k + 2]) / 3;
      min = Math.min(min, v); max = Math.max(max, v); sum += v; count++;
    }
    return { flat: max - min < 16, mean: sum / count };
  };
  // La franja es clara, lisa de arriba abajo y mide lo que una barra de scroll
  // (hasta 16 px). Un fondo liso, pero oscuro o más ancho, es parte del sitio.
  const edge = column(W - 3);
  let strip = 0;
  if (edge.flat && edge.mean > 200) {
    while (strip < 24) {
      const c = column(W - 1 - strip);
      if (!c.flat || Math.abs(c.mean - edge.mean) > 14) break;
      strip++;
    }
  }
  if (strip < 4 || strip > 16) {
    console.log(n, "sin franja");
    continue;
  }
  const cut = Math.max(strip + 2, 13);
  const body = await sharp(input)
    .extract({ left: 0, top: BAR, width: W - cut, height: H - BAR })
    .resize(W, H - BAR, { fit: "fill" })
    .toBuffer();
  const out = await sharp(input).composite([{ input: body, left: 0, top: BAR }]).png().toBuffer();
  await writeFile(file, await sharp(out).webp({ quality: 82 }).toBuffer());
  await writeFile(`public/work/cilindro/${n}-s.webp`, await sharp(out).resize(640).webp({ quality: 78 }).toBuffer());
  console.log(n, "franja de", strip, "px recortada");
}
