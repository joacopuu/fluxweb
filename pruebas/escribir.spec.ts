import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Lo que ya falló una vez: se escribía una letra y el campo perdía el foco.
 * Se tipea tecla por tecla en cada campo del sitio, y después de cada letra se
 * mira que esté todo lo escrito, que el foco siga ahí y que la página no salte.
 */
const FRASE = "Hola, ¿cómo están? Señor Ñandú & Cía.";

async function tipear(page: Page, campo: Locator) {
  await campo.click();
  await expect(campo).toBeFocused();
  const y = await page.evaluate(() => window.scrollY);
  let van = "";
  for (const letra of FRASE) {
    await page.keyboard.type(letra);
    van += letra;
    await expect(campo).toBeFocused();
    expect(await campo.inputValue()).toBe(van);
  }
  expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(60);
}

test("el nombre, sobre el titular del boceto", async ({ page }) => {
  await page.goto("/");
  await page.locator(".portada-frase [data-rubro=comercio]").click();
  const nombre = page.locator("[data-nombre]");
  await tipear(page, nombre);
  // Enter confirma, no agrega un renglón.
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "¿Qué querés que haga la gente cuando entre?" })).toBeVisible();
  await expect(page.locator("[data-activa] .bo-nombre")).toHaveText(FRASE);
});

test("otra cosa", async ({ page }) => {
  await page.goto("/");
  await page.locator(".portada-frase [data-rubro=otra]").click();
  await tipear(page, page.locator("#otra-cosa"));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "¿Cómo se llama?" })).toBeVisible();
});

test("el formulario de contacto", async ({ page }) => {
  await page.goto("/#contacto");
  const form = page.locator("#contacto").getByRole("form", { name: "Escribinos por email" });
  for (const campo of ["Tu nombre", "Tu email o teléfono", "Qué tenés en mente"]) await tipear(page, form.getByLabel(campo));
});

test("el formulario del final de la encuesta", async ({ page }) => {
  await page.goto("/boceto#r=marca&n=Siesta&q=comprar&c=calida&d=instagram");
  await page.getByRole("button", { name: "Cambiarle algo" }).click();
  const taller = page.getByRole("dialog", { name: "Armá tu web" });
  await taller.locator("[data-quiero]").waitFor();
  const incluye = taller.getByRole("button", { name: "Qué incluye" });
  if (await incluye.isVisible()) await incluye.click();
  await taller.getByRole("button", { name: /email/ }).click();
  const form = taller.getByRole("form", { name: "Escribinos por email" });
  for (const campo of ["Tu nombre", "Tu email o teléfono"]) await tipear(page, form.getByLabel(campo));
});
