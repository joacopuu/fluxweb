import { expect, test } from "@playwright/test";

const FRASE = "Hola, ¿cómo están? Señor Ñandú & Cía.";

test("se escribe de corrido en cada campo del formulario", async ({ page }) => {
  await page.goto("/#contacto");
  const form = page.getByRole("form", { name: "Contanos tu proyecto" });
  await form.waitFor();
  await form.getByText("Landing page").click();
  await form.getByRole("button", { name: "Seguir" }).click();
  await form.getByText("Tengo la idea").click();
  await form.getByRole("button", { name: "Seguir" }).click();
  for (const label of ["¿Qué problema querés resolver?"]) {
    const field = form.getByRole("textbox", { name: label });
    await field.click();
    const before = await page.evaluate(() => window.scrollY);
    await page.keyboard.type(FRASE, { delay: 15 });
    await expect(field).toHaveValue(FRASE);
    await expect(field).toBeFocused();
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(40);
  }
});
