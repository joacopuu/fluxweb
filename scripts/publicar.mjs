/**
 * `npm run deploy`: compila y publica el Worker `fluxweb-v2`.
 *
 * La medición usa Analytics Engine, que en una cuenta nueva hay que habilitar
 * una vez en el panel (Workers y Pages > Analytics Engine). Si todavía no lo
 * está, Cloudflare rechaza la publicación entera: en ese caso se publica igual,
 * sin ese binding, y los eventos quedan en los registros del Worker.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";

const correr = (args) => {
  const r = spawnSync("npx", args, { shell: true, encoding: "utf8", stdio: ["inherit", "pipe", "pipe"] });
  process.stdout.write(r.stdout ?? "");
  process.stderr.write(r.stderr ?? "");
  return { ok: r.status === 0, texto: `${r.stdout}${r.stderr}` };
};

const config = JSON.parse(readFileSync("wrangler.jsonc", "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, ""));
if (config.name !== "fluxweb-v2") {
  console.error(`El Worker tiene que llamarse "fluxweb-v2" y dice "${config.name}". No se publica: "fluxweb" es el sitio anterior.`);
  process.exit(1);
}

if (!correr(["opennextjs-cloudflare", "build"]).ok) process.exit(1);
let r = correr(["opennextjs-cloudflare", "deploy"]);
if (!r.ok && /analytics engine/i.test(r.texto)) {
  console.log("\nAnalytics Engine no está habilitado en la cuenta: se publica sin ese binding.\n");
  const temporal = "wrangler.sin-medicion.json";
  delete config.analytics_engine_datasets;
  writeFileSync(temporal, JSON.stringify(config, null, 2));
  r = correr(["opennextjs-cloudflare", "deploy", "-c", temporal]);
  rmSync(temporal, { force: true });
  if (r.ok) console.log("\nPublicado. Para activar la medición: habilitá Analytics Engine en el panel y volvé a publicar.");
}
process.exit(r.ok ? 0 : 1);
