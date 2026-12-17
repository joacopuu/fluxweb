/** Recorre una página con la rueda y arma una hoja con cada pantalla: node scripts/recorrido.mjs <ruta> <nombre> <anchoXalto> [cols] */
import { chromium } from "@playwright/test";
import sharp from "sharp";
const [route, name, size, cols = "6"] = process.argv.slice(2);
const base = process.env.BASE ?? "http://localhost:3100";
const [width, height] = size.split("x").map(Number);
const mobile = width < 700;
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
const page = await context.newPage();
page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(m.type(), m.text().slice(0, 200)));
await page.goto(base + route, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
const shots = [];
const step = Math.round(height * Number(process.env.STEP ?? 1));
for (let i = 0; i < Number(process.env.MAX ?? 40); i++) {
  await page.waitForTimeout(900);
  shots.push(await page.screenshot());
  const before = await page.evaluate(() => scrollY);
  for (let k = 0; k < 4; k++) { await page.mouse.move(width / 2, height / 2); await page.mouse.wheel(0, step / 4); await page.waitForTimeout(60); }
  await page.waitForTimeout(700);
  if ((await page.evaluate(() => scrollY)) - before < 4) break;
}
console.log("pantallas:", (await page.evaluate(() => document.documentElement.scrollHeight)) / height, "desborde:", await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
await browser.close();
const H = Number(process.env.H ?? (mobile ? 620 : 300));
const C = Number(cols);
const cells = await Promise.all(shots.map(async (s) => sharp(s).resize({ height: H }).png().toBuffer()));
const W = (await sharp(cells[0]).metadata()).width;
const rows = Math.ceil(cells.length / C);
await sharp({ create: { width: C * (W + 8), height: rows * (H + 8), channels: 3, background: "#c0f" } })
  .composite(cells.map((input, i) => ({ input, left: (i % C) * (W + 8), top: Math.floor(i / C) * (H + 8) })))
  .jpeg({ quality: 80 }).toFile(`.pruebas/${name}.jpg`);
