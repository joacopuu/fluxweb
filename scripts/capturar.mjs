/**
 * Capturas para mirar el sitio: node scripts/capturar.mjs <ruta> <nombre> [anchoXalto ...]
 * Variables: BASE (http://localhost:3100), Y (scroll previo), FULL=1, WAIT (ms), EVAL (js previo).
 */
import { chromium } from "@playwright/test";
const [route = "/", name = "captura", ...sizes] = process.argv.slice(2);
const base = process.env.BASE ?? "http://localhost:3100";
const browser = await chromium.launch({ channel: "chrome" });
for (const size of sizes.length ? sizes : ["375x812", "1280x800"]) {
  const [width, height] = size.split("x").map(Number);
  const mobile = width < 700;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, reducedMotion: process.env.RM ? "reduce" : "no-preference" });
  const page = await context.newPage();
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.log(size, m.type(), m.text().slice(0, 200)));
  page.on("pageerror", (e) => console.log(size, "pageerror", e.message.slice(0, 160)));
  await page.goto(base + route, { waitUntil: "networkidle" });
  if (process.env.EVAL) await page.evaluate(process.env.EVAL);
  if (process.env.Y) await page.mouse.wheel(0, Number(process.env.Y));
  await page.waitForTimeout(Number(process.env.WAIT ?? 2500));
  await page.screenshot({ path: `.pruebas/${name}-${size}.png`, fullPage: !!process.env.FULL });
  await context.close();
}
await browser.close();
