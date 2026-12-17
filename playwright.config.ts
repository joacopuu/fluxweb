import { defineConfig, devices } from "@playwright/test";

/**
 * Pruebas de lo que ya falló una vez y de lo que más nos cuesta que falle.
 * Corren sobre el build de producción: `npm test`.
 * Con BASE_URL apuntan a otro lado (por ejemplo, al sitio publicado).
 */
const base = process.env.BASE_URL;

export default defineConfig({
  testDir: "./pruebas",
  outputDir: "./.pruebas/resultados",
  timeout: base ? 240_000 : 60_000,
  retries: 0,
  workers: 3,
  reporter: [["list"]],
  use: {
    baseURL: base ?? "http://localhost:3100",
    locale: "es-AR",
    // Contra el sitio publicado, las pruebas se marcan como del equipo: no entran en la medición.
    storageState: base ? { cookies: [], origins: [{ origin: new URL(base).origin, localStorage: [{ name: "fluxweb:equipo", value: "1" }] }] } : undefined,
  },
  projects: [
    { name: "celular", use: { ...devices["Pixel 7"], channel: "chrome" } },
    { name: "escritorio", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 900 } } },
  ],
  webServer: base
    ? undefined
    : { command: "npx next start -p 3100", url: "http://localhost:3100", reuseExistingServer: true, timeout: 120_000 },
});
