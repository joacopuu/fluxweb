/** Junta varias capturas de .pruebas en una sola hoja: node scripts/hoja.mjs salida alto a.png b.png ... (COLS=n) */
import sharp from "sharp";
const [out, h, ...files] = process.argv.slice(2);
const height = Number(h);
const cols = Number(process.env.COLS ?? files.length);
const cells = [];
for (const f of files) {
  const input = await sharp(`.pruebas/${f}`).resize({ height }).png().toBuffer();
  cells.push({ input, width: (await sharp(input).metadata()).width });
}
let top = 0, full = 0;
const place = [];
for (let r = 0; r < cells.length; r += cols) {
  let left = 0;
  for (const c of cells.slice(r, r + cols)) { place.push({ input: c.input, left, top }); left += c.width + 12; }
  full = Math.max(full, left);
  top += height + 12;
}
await sharp({ create: { width: full, height: top, channels: 3, background: "#777" } }).composite(place).jpeg({ quality: 82 }).toFile(`.pruebas/${out}.jpg`);
