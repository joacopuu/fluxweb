import { expect, test } from "@playwright/test";

const paginas = ["/", "/trabajos/mirande-aybar", "/trabajos/beclean", "/trabajos/fluxweb", "/privacidad", "/boceto", "/no-existe"];

test("ningún plazo nuestro en todo el sitio", async ({ page }) => {
  for (const ruta of paginas) {
    await page.goto(ruta);
    const texto = await page.evaluate(
      () => `${document.body.textContent} ${[...document.querySelectorAll("meta")].map((m) => m.content).join(" ")}`,
    );
    expect(texto, ruta).not.toMatch(
      /\d+\s*(a|o|-|–)\s*\d+\s*(semanas|días)|dos a tres semanas|horas hábiles|media hora|para cuándo|etapas y fechas|plazo|cuánto tarda|en \d+ días|en pocos días|rápidamente/i,
    );
  }
});

test("todos los WhatsApp van al número principal, y el otro es solo una alternativa", async ({ page }) => {
  for (const ruta of paginas) {
    await page.goto(ruta);
    const enlaces = await page.locator('a[href*="wa.me/"]').evaluateAll((as) =>
      as.map((a) => ({ href: (a as HTMLAnchorElement).href, donde: a.closest("#contacto") ? "contacto" : a.closest("footer") ? "pie" : "otro" })),
    );
    expect(enlaces.length, ruta).toBeGreaterThan(0);
    for (const e of enlaces) if (!e.href.includes("5493516518107")) expect(["contacto", "pie"], `${ruta} ${e.href}`).toContain(e.donde);
  }
});

test("sin scroll horizontal de 320 a 2560", async ({ page }) => {
  test.setTimeout(120_000);
  for (const ruta of paginas)
    for (const width of [320, 375, 414, 768, 1024, 1280, 1536, 1920, 2560]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(ruta);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(60);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${ruta} a ${width}`).toBeLessThanOrEqual(0);
    }
});

test("el contacto nunca dice que salió algo que no salió", async ({ request }) => {
  const r = await request.post("/api/contacto", {
    data: { nombre: "Prueba automática", contacto: "351 000 0000", mensaje: "Esto es una prueba.", web: "lo-completó-un-bot" },
  });
  const d = await r.json();
  // Sin clave de envío tiene que avisar. Con clave, solo `ok` si salió.
  if (d.ok) expect(r.status()).toBe(200);
  else expect(r.status()).toBeGreaterThanOrEqual(400);
  if (!(await (await request.get("/api/contacto")).json()).email) expect(d).toMatchObject({ ok: false, codigo: "sin_conectar" });
});

test("la medición rechaza lo que no conoce", async ({ request }) => {
  // Un evento válido se guarda: contra el sitio publicado ensuciaría los números.
  if (!process.env.BASE_URL)
    expect((await request.post("/api/evento", { data: { evento: "encuesta_paso", paso: "rubro", valor: "marca" } })).status()).toBe(204);
  expect((await request.post("/api/evento", { data: { evento: "cualquiera" } })).status()).toBe(400);
  expect((await request.post("/api/evento", { data: { evento: "encuesta_paso", valor: "x".repeat(200) } })).status()).toBe(400);
});
