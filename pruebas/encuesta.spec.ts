import { expect, test, type Page } from "@playwright/test";

const mensaje = async (page: Page) =>
  new URL((await page.locator("[data-quiero]").first().getAttribute("href"))!).searchParams.get("text")!;

async function completar(page: Page, rubro = "inmobiliaria", nombre = "Sierras Propiedades") {
  await page.locator(`.portada-frase [data-rubro=${rubro}]`).click();
  const campo = page.locator("[data-nombre]");
  await campo.click();
  await campo.fill(nombre);
  await page.getByRole("button", { name: "Así se llama" }).click();
  await page.locator(".taller-lista button").first().click();
  await page.locator(".taller-caracteres label", { hasText: "Exclusiva" }).click();
  await page.getByRole("button", { name: "Me quedo con la exclusiva" }).click();
  await page.getByRole("button", { name: "En portales o marketplaces" }).click();
  await expect(page.locator("[data-quiero]")).toBeVisible();
}

test("del primer toque al WhatsApp armado", async ({ page }) => {
  const errores: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errores.push(m.text()));
  page.on("pageerror", (e) => errores.push(e.message));
  await page.goto("/");
  // Las opciones se ven sin scrollear.
  await expect(page.locator(".portada-frase [data-rubro=otra]")).toBeInViewport();
  const inicio = Date.now();
  await completar(page);
  expect(Date.now() - inicio).toBeLessThan(20_000);
  const texto = await mensaje(page);
  expect(texto).toContain("Tengo una inmobiliaria y se llama Sierras Propiedades.");
  expect(texto).toContain("Quiero que me consulten directo y me gusta algo exclusivo.");
  expect(texto).toContain("Hoy me encuentran en los portales.");
  expect(await page.locator("[data-quiero]").getAttribute("href")).toContain("wa.me/5493516518107");
  expect(errores).toEqual([]);
});

test("el enlace abre lo mismo en otro dispositivo", async ({ page, browser }) => {
  await page.goto("/");
  await completar(page, "profesional", "Dra. Núñez & Peña, Óptica «El Ñandú» 100%");
  const enlace = (await mensaje(page)).match(/https?:\S+/)![0];
  const leer = (p: Page) =>
    p.evaluate(() => {
      const bo = document.querySelector("[data-activa] .bo, .ver-boceto .bo")!;
      return { clase: bo.className, estilo: bo.getAttribute("style"), texto: bo.textContent };
    });
  const propio = await leer(page);
  const otro = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p2 = await otro.newPage();
  await p2.goto(enlace);
  await p2.locator(".ver-boceto .bo").waitFor();
  expect(await leer(p2)).toEqual(propio);
  // Las respuestas no pasan por el servidor.
  expect(new URL(enlace).search).toBe("");
  await otro.close();
});

test("sigue donde quedó después de recargar, y se puede cambiar cualquier respuesta", async ({ page }) => {
  await page.goto("/");
  await page.locator(".portada-frase [data-rubro=turnos]").click();
  await page.locator("[data-nombre]").fill("Corte Norte");
  await page.reload();
  await expect(page.locator(".portada-texto").getByText("Corte Norte quedó a medio armar.")).toBeVisible();
  await page.locator('.portada-texto [data-armar="portada"]').click();
  await expect(page.getByRole("heading", { name: "¿Qué querés que haga la gente cuando entre?" })).toBeVisible();
  await page.locator(".taller-lista button").first().click();
  await page.getByRole("button", { name: /Me quedo con/ }).click();
  await page.getByRole("button", { name: "En ningún lado" }).click();
  await page.locator("[data-quiero]").waitFor();
  const incluye = page.getByRole("button", { name: "Qué incluye" });
  if (await incluye.isVisible()) await incluye.click();
  await page.getByRole("button", { name: /^Cambiar: en ningún lado/ }).click();
  await page.getByRole("button", { name: "Por recomendación" }).click();
  expect(await mensaje(page)).toContain("por recomendación");
  expect(await mensaje(page)).toContain("Corte Norte");
});

test("deslizar cambia el carácter y la página va con el dedo", async ({ page }) => {
  await page.goto("/");
  await page.locator(".portada-frase [data-rubro=marca]").click();
  await page.getByRole("button", { name: "Todavía no tiene nombre" }).click();
  await page.locator(".taller-lista button").first().click();
  await page.waitForTimeout(300);
  await page.locator(".taller-caracteres label", { hasText: "Sobria" }).click();
  await page.waitForTimeout(800);
  const caja = (await page.locator(".taller-escenario").boundingBox())!;
  const riel = () => page.locator(".taller-riel").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  const y = caja.y + 160;
  const x = caja.x + caja.width * 0.8;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 60, y, { steps: 4 });
  const antes = await riel();
  await page.mouse.move(x - 120, y, { steps: 4 });
  // Ya agarrada, se mueve exactamente lo que se mueve el dedo.
  expect(Math.abs((await riel()) - antes + 60)).toBeLessThan(2);
  await page.mouse.move(x - caja.width * 0.6, y, { steps: 4 });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Me quedo con la cálida" })).toBeVisible();
  await expect.poll(async () => Math.abs((await riel()) + caja.width) < 1).toBe(true);
});

test("con teclado solo, y con movimiento reducido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".portada-frase [data-rubro=producto]").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Armá tu web" })).toBeVisible();
  // El resto de la página no recibe foco mientras el taller está abierto.
  expect(await page.locator("main").evaluate((m) => m.closest("[inert]") !== null)).toBe(true);
  await page.locator("[data-nombre]").focus();
  await page.keyboard.type("Brisa");
  await page.keyboard.press("Enter");
  await page.locator(".taller-lista button").first().focus();
  await page.keyboard.press("Enter");
  await page.locator(".taller-caracteres input:checked").focus();
  await page.keyboard.press("ArrowRight");
  await page.getByRole("button", { name: /Me quedo con/ }).focus();
  await page.keyboard.press("Enter");
  await page.locator(".taller-lista button").first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-quiero]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Armá tu web" })).toBeHidden();
  expect(await page.locator("main").evaluate((m) => m.closest("[inert]") !== null)).toBe(false);
});

test("el botón atrás cierra la encuesta y no el sitio", async ({ page }) => {
  await page.goto("/");
  await page.locator(".portada-frase [data-rubro=estudio]").click();
  await expect(page.getByRole("dialog", { name: "Armá tu web" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("dialog", { name: "Armá tu web" })).toBeHidden();
  expect(new URL(page.url()).pathname).toBe("/");
});

test("cambiar un boceto ajeno actualiza el enlace, y «Armar la mía» no borra la propia", async ({ page }) => {
  await page.goto("/");
  await page.locator(".portada-frase [data-rubro=turnos]").click();
  await page.locator("[data-nombre]").fill("Corte Norte");
  await page.goto("/boceto#r=marca&n=Siesta&q=comprar&c=calida&d=instagram");
  await page.getByRole("button", { name: "Armar la mía" }).click();
  await expect(page.locator("[data-activa] .bo-nombre")).toHaveText("Corte Norte");
  await page.goto("about:blank");
  await page.goto("/boceto#r=marca&n=Siesta&q=comprar&c=calida&d=instagram");
  await page.getByRole("button", { name: "Cambiarle algo" }).click();
  const incluye = page.getByRole("button", { name: "Qué incluye" });
  await page.locator(".taller [data-quiero]").waitFor();
  if (await incluye.isVisible()) await incluye.click();
  await page.getByRole("button", { name: /^Cambiar: algo cálido/ }).click();
  await page.locator(".taller-caracteres label", { hasText: "Atrevida" }).click();
  await page.getByRole("button", { name: "Me quedo con la atrevida" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".ver-boceto .bo-atrevida")).toBeVisible();
  expect(await mensaje(page)).toContain("algo atrevido");
});
