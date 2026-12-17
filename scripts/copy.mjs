/** Arma COPY.md con los textos que usa el sitio, para leerlos de corrido: node scripts/copy.mjs */
import { readFileSync, writeFileSync } from "node:fs";
import { audiences } from "../src/content/audiences.ts";
import { cases } from "../src/content/cases.ts";
import { faq, facts, stages } from "../src/content/home.ts";
import { canales, ordenRubros, rubros, textoCaracter } from "../src/content/rubros.ts";
import { automations, services } from "../src/content/services.ts";
const wa = [...readFileSync("src/config/whatsapp.ts", "utf8").matchAll(/^ {2}(\w+): "(.+)",$/gm)];
const o = [];
const l = (...t) => o.push(...t, "");
l("# COPY", "Se genera con `node scripts/copy.mjs` a partir de `src/content/` y `src/config/`. Para cambiar un texto, cambialo ahí y volvé a correrlo. Los titulares de cada sección están en `src/components/sections/`.");
l("## Portada", "**Mirá tu web antes de *encargarla*.**", "", "Somos un estudio de diseño y desarrollo web de Córdoba. Contanos qué tenés entre manos y te mostramos, acá mismo, cómo quedaría la tuya. (En el celular: «Tocá lo tuyo y mirá cómo quedaría».)", "", `Tengo ${ordenRubros.map((r) => (r === "otra" ? "otra cosa" : rubros[r].tengo)).join(", ")}.`);
l("## La encuesta", "El botón se llama siempre **Armar mi web**.", "", "1. ¿Qué tenés entre manos?", "2. ¿Cómo se llama?", "3. ¿Qué querés que haga la gente cuando entre?", "4. ¿Cómo la sentís?", "5. ¿Dónde te encuentran hoy?");
l("### Caracteres", ...Object.values(textoCaracter).map((c) => `- **${c.nombre}** («${c.gusta}»): ${c.idea}`));
l("### Dónde te encuentran", ...canales.map((c) => `- **${c.opcion}**: ${c.respuesta}`));
for (const r of Object.values(rubros)) {
  l(`### ${r.que} («Tengo ${r.tengo}»)`, ...Object.entries(r.linea).map(([c, t]) => `- ${textoCaracter[c].nombre}: ${t}`), `- Frase: ${r.dicho}`, `- ${r.piezas.titulo}: ${r.piezas.lista.map((p) => `${p.nombre} (${p.detalle.toLowerCase()})`).join("; ")}`, `- ${r.quien.titulo}: ${r.quien.texto}`, "", "| Quiero que… | Botón | Le armaríamos |", "|---|---|---|", ...r.objetivos.map((x) => `| ${x.quiero} | ${x.boton} | ${x.partes} |`), ...(r.respuestas ? ["", ...Object.entries(r.respuestas).map(([k, t]) => `- Respuesta propia (${k}): ${t}`)] : []), ...(r.caso ? [`- Trabajo parecido: ${r.caso.nombre}. ${r.caso.porque}`] : []));
}
l("## Trabajos", ...cases.map((c) => `- **${c.name}**: ${c.summary} Invitación: ${c.cta}`));
l("## Qué hacemos («Quiero…»)", ...services.map((s) => `- **${s.name}** (${s.tipo.toLowerCase()}): ${s.what} Invitación: ${s.invita}`), "", ...automations.map((a) => `- «${a.pain}»: ${a.fix}`));
l("## Lo que ya estás pensando", ...audiences.map((a) => `- ${rubros[a.rubro].que}. «${a.objection}» ${a.answer}`));
l("## Sabés cuánto sale antes de empezar", ...facts.map((f) => `- **${f.fact}** ${f.note}`), "", ...stages.map((s, i) => `${i + 1}. **${s.name}.** ${s.body} Recibís: ${s.get}`));
l("## Preguntas", ...faq.flatMap((f) => [`**${f.q}**`, f.a, ""]));
l("## Mensajes de WhatsApp por sección", ...wa.map((m) => `- \`${m[1]}\`: ${m[2]}`));
writeFileSync("COPY.md", o.join("\n").replace(/\n{3,}/g, "\n\n"));
