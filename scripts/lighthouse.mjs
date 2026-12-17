/** Lighthouse mobile de las páginas principales: node scripts/lighthouse.mjs [base] */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
const base = process.argv[2] ?? "http://localhost:3100";
mkdirSync(".pruebas/lh", { recursive: true });
for (const ruta of (process.env.RUTAS ?? "/,/trabajos/mirande-aybar,/trabajos/beclean,/trabajos/fluxweb,/boceto,/privacidad").split(",")) {
  const out = `.pruebas/lh/${ruta.replace(/\W+/g, "-") || "home"}.json`;
  try { execSync(`npx --yes lighthouse@latest "${base}${ruta}" --form-factor=mobile --screenEmulation.mobile --output=json --output-path="${out}" --quiet --chrome-flags="--headless=new"`, { stdio: "ignore" }); } catch {}
  const r = JSON.parse(readFileSync(out, "utf8")), a = r.audits, c = r.categories;
  console.log(ruta, ["performance", "accessibility", "best-practices", "seo"].map((k) => Math.round(c[k].score * 100)).join(" / "), "| LCP", a["largest-contentful-paint"].displayValue, "obs", Math.round(a.metrics?.details?.items?.[0]?.observedLargestContentfulPaint ?? 0), "| CLS", a["cumulative-layout-shift"].displayValue, "| TBT", a["total-blocking-time"].displayValue);
  for (const k of ["accessibility", "best-practices", "seo"]) for (const ref of c[k].auditRefs) { const u = a[ref.id]; if (u.score !== null && u.score < 1 && !["informative", "notApplicable", "manual"].includes(u.scoreDisplayMode)) console.log("   -", ref.id, JSON.stringify((u.details?.items ?? []).slice(0, 4).map((i) => i.node?.snippet ?? i.description ?? i.url ?? "")).slice(0, 500)); }
}
