/** Rehace las capturas del caso FluxWeb (public/work/fluxweb): node scripts/capturas-caso.mjs [base] */
import { chromium, devices } from "@playwright/test";
import sharp from "sharp";
const base = process.argv[2] ?? "http://localhost:3100";
const b = await chromium.launch({ channel: "chrome" });
const abrir = (w, h, movil) => b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, ...(movil ? { isMobile: true, hasTouch: true, userAgent: devices["Pixel 7"].userAgent } : {}) }).then((c) => c.newPage());
const guardar = async (p, nombre, ancho) => sharp(await p.screenshot()).resize({ width: ancho }).webp({ quality: 80 }).toFile(`public/work/fluxweb/${nombre}.webp`);
const hasta = async (p, rubro, nombre, caracter) => {
  await p.locator(`.portada-frase [data-rubro=${rubro}]`).click(); await p.waitForTimeout(900);
  await p.locator("[data-nombre]").click(); await p.keyboard.type(nombre); await p.waitForTimeout(500);
  if (!caracter) return;
  await p.getByRole("button", { name: "Así se llama" }).click(); await p.locator(".taller-lista button").first().click(); await p.waitForTimeout(3600);
  await p.locator(".taller-caracteres label", { hasText: caracter }).click(); await p.waitForTimeout(1300);
};
let p = await abrir(1200, 750);
await p.goto(base); await p.waitForTimeout(1800); await guardar(p, "portada", 2400);
const portal = await p.evaluate(() => document.querySelector("#trabajos").getBoundingClientRect().top + scrollY);
await p.mouse.move(5, 400);
for (let y = 0; y < portal + 300; y += 100) { await p.mouse.wheel(0, 100); await p.waitForTimeout(60); }
await p.waitForTimeout(1400); await guardar(p, "portal", 2400);
await p.evaluate(() => document.querySelector("#caso-mirande-aybar").scrollIntoView({ block: "center" })); await p.waitForTimeout(2600); await guardar(p, "piel", 2400);
p = await abrir(1200, 750); await p.goto(base); await hasta(p, "profesional", "Lic. Ana Muñoz"); await guardar(p, "nombre", 2400);
p = await abrir(1200, 750); await p.goto(base); await hasta(p, "turnos", "Corte Norte", "Atrevida"); await guardar(p, "caracter", 2400);
p = await abrir(390, 844, true); await p.goto(base); await p.waitForTimeout(1800); await guardar(p, "m-portada", 780);
await hasta(p, "comercio", "Almacén Ñandú", "Cálida"); await guardar(p, "m-caracter", 780);
p = await abrir(390, 844, true); await p.goto(base); await hasta(p, "inmobiliaria", "Sierras Propiedades", "Exclusiva");
await p.getByRole("button", { name: /Me quedo/ }).click(); await p.locator(".taller-lista button").nth(1).click(); await p.waitForTimeout(4200); await guardar(p, "m-final", 780);
await b.close();
