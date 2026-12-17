/** Imágenes para compartir (1200×630), compuestas con bocetos de verdad: node scripts/og.mjs [base] */
import { chromium } from "@playwright/test";
import sharp from "sharp";
const base = process.argv[2] ?? "http://localhost:3100";
const b = await chromium.launch({ channel: "chrome" });
const foto = async (hash) => {
  const p = await b.newPage({ viewport: { width: 375, height: 760 }, deviceScaleFactor: 2 });
  await p.goto(`${base}/boceto#${hash}`); await p.waitForTimeout(1200);
  const png = await p.screenshot({ clip: { x: 0, y: 0, width: 375, height: 610 } });
  await p.close();
  return `data:image/jpeg;base64,${(await sharp(png).jpeg({ quality: 92 }).toBuffer()).toString("base64")}`;
};
const a = await foto("r=inmobiliaria&n=Sierras%20Propiedades&c=calida");
const c = await foto("r=producto&n=Brisa&c=atrevida");
const d = await foto("r=comercio&n=Almac%C3%A9n%20%C3%91and%C3%BA&c=exclusiva");
const componer = async (archivo, titulo, bajada) => {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto(`${base}/privacidad`);
  await p.evaluate(([titulo, bajada, a, c, d]) => {
    const marca = document.querySelector("header a").innerHTML;
    document.body.innerHTML = `<div style="position:fixed;inset:0;background:#14150e;color:#f0e9d6;overflow:hidden">
      <div style="position:absolute;left:64px;top:56px;display:flex;gap:12px;align-items:center;--accent:#b9bd7a;color:#f0e9d6;zoom:1.35">${marca}</div>
      <p style="position:absolute;left:64px;top:176px;width:540px;font:500 84px/0.98 var(--font-display);letter-spacing:-.035em">${titulo}</p>
      <p style="position:absolute;left:64px;bottom:60px;width:470px;font-size:27px;line-height:1.35;color:#a3a58c">${bajada}</p>
      ${[[d, 905, 96, 6], [c, 640, 130, -5], [a, 770, 40, 1]].map(([src, x, y, r]) => `<img src="${src}" style="position:absolute;left:${x}px;top:${y}px;width:300px;border-radius:16px;rotate:${r}deg;box-shadow:0 24px 60px rgba(0,0,0,.5)">`).join("")}
    </div>`;
  }, [titulo, bajada, a, c, d]);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await sharp(await p.screenshot()).png({ palette: true, quality: 92 }).toFile(archivo);
  await p.close();
};
const em = (t) => `<em style="font-style:italic;color:#b9bd7a">${t}</em>`;
await componer("src/app/opengraph-image.png", `Mirá tu web antes de ${em("encargarla")}.`, "Estudio de diseño y desarrollo web. Córdoba, Argentina.");
await componer("src/app/boceto/opengraph-image.png", `Mirá cómo quedaría ${em("esta web")}.`, "Un boceto hecho en FluxWeb. Tocá para abrirlo.");
await b.close();
