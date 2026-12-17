import { expect, test, type Page } from "@playwright/test";

/**
 * Las baldosas se encimaban porque cada una tenía su propia animación. Ahora
 * hay una sola, así que el desfase se mide de dos maneras: cuántos relojes hay
 * y si el ángulo entre baldosas vecinas es siempre el mismo.
 */
async function medir(page: Page) {
  return page.evaluate(() => {
    const tiles = Array.from(document.querySelectorAll<HTMLElement>("[data-baldosa]"));
    const band = tiles[0]?.parentElement?.parentElement;
    if (!band) return { baldosas: 0, relojes: 0, desfase: NaN, salto: NaN };
    const clocks = document.getAnimations().filter((a) => {
      const target = (a.effect as KeyframeEffect | null)?.target;
      return target instanceof Element && band.contains(target) && target !== band;
    });
    const times = clocks.map((a) => Number(a.currentTime));
    const angles = tiles.map((t) => {
      const m = new DOMMatrix(getComputedStyle(t).transform);
      return (Math.atan2(-m.m13, m.m11) * 180) / Math.PI;
    });
    const steps = angles.map((a, i) => (((angles[(i + 1) % angles.length] - a) % 360) + 360) % 360);
    return {
      baldosas: tiles.length,
      relojes: clocks.length,
      desfase: Math.max(...times) - Math.min(...times),
      salto: Math.max(...steps) - Math.min(...steps),
    };
  });
}

async function alineadas(page: Page) {
  const m = await medir(page);
  expect(m.baldosas).toBeGreaterThanOrEqual(3);
  expect(m.relojes).toBe(1);
  expect(m.desfase).toBe(0);
  expect(m.salto).toBeLessThan(0.01);
}

const fila = (page: Page) => page.locator("[data-baldosa]").first();

test("las baldosas no se desfasan en diez recargas", async ({ page }) => {
  for (let i = 0; i < 10; i++) {
    await page.goto("/");
    await fila(page).waitFor({ state: "attached" });
    await page.locator("[data-cilindro]").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350 + i * 60);
    await alineadas(page);
  }
});

test("ni después de arrastrar, cambiar el tamaño y cambiar de pestaña", async ({ page, context }) => {
  await page.goto("/");
  await fila(page).waitFor({ state: "attached" });
  const band = page.locator("[data-cilindro]");
  await band.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const box = (await band.boundingBox())!;
  const y = box.y + box.height / 2;

  for (const dx of [-160, 220, -90]) {
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + dx, y, { steps: 8 });
    await alineadas(page);
    await page.mouse.up();
    await page.waitForTimeout(250);
    await alineadas(page);
  }

  for (const size of [{ width: 900, height: 700 }, { width: 390, height: 780 }, { width: 1280, height: 720 }]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(400);
    await alineadas(page);
  }

  const other = await context.newPage();
  await other.goto("about:blank");
  await other.bringToFront();
  await other.waitForTimeout(1500);
  await page.bringToFront();
  await page.waitForTimeout(400);
  await alineadas(page);
});
