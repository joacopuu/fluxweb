/**
 * Hoja de bocetos: node scripts/bocetos.mjs <nombre> "<hash>|<hash>|..." [ancho] [alto] [FULL]
 * Usa la página pública del enlace (/boceto).
 */
import { chromium } from "@playwright/test";
import sharp from "sharp";
const [out, list, w = "375", h = "720"] = process.argv.slice(2);
const base = process.env.BASE ?? "http://localhost:3200";
const full = !!process.env.FULL;
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: Number(process.env.DPR ?? 1) });
page.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 200)));
const cells = [];
for (const hash of list.split("|")) {
  await page.goto(`${base}/boceto#${hash}`);
  await page.reload({ waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  if (full) {
    const total = await page.evaluate(() => { const s = document.querySelector(".ver-boceto"); s.style.setProperty("--bo-alto", innerHeight + "px"); document.querySelectorAll("header:not(.bo-portada), footer:not(.bo-cierre), .grain, nextjs-portal, .skip, .ver-barra").forEach((e) => e.remove()); document.querySelectorAll("img").forEach((i) => (i.loading = "eager")); return s.scrollHeight; });
    await page.waitForLoadState("networkidle"); await page.waitForTimeout(700);
    cells.push(await page.screenshot({ clip: { x: 0, y: 0, width: +w, height: Math.min(total, 9000) }, fullPage: true }));
  } else cells.push(await page.screenshot());
  const over = await page.evaluate(() => { const b = document.querySelector(".bo"); const W = b.clientWidth; return [...b.querySelectorAll("h2,h3,p,button,.bo-nombre,li")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest(".bo-cinta,[aria-hidden],.bo-piezas ul") && (r.right > W + 1 || r.left < -1); }).map((e) => e.className || e.tagName).slice(0, 3); });
  if (over.length) console.log("desborda", hash, over);
}
await browser.close();
const H = Number(process.env.H ?? 560), C = Number(process.env.COLS ?? 4);
const imgs = await Promise.all(cells.map((c) => sharp(c).resize(full ? { width: Number(process.env.W ?? 300) } : { height: H }).png().toBuffer({ resolveWithObject: true })));
let x = 0, y = 0, W = 0, rh = 0; const place = [];
imgs.forEach((im, i) => { if (i % C === 0 && i) { y += rh + 10; x = 0; rh = 0; } place.push({ input: im.data, left: x, top: y }); x += im.info.width + 10; rh = Math.max(rh, im.info.height); W = Math.max(W, x); });
await sharp({ create: { width: W, height: y + rh, channels: 3, background: "#888" } }).composite(place).jpeg({ quality: 84 }).toFile(`.pruebas/${out}.jpg`);
