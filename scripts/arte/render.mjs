/**
 * Renderiza las escenas de los bocetos con WebGL y las guarda en
 * `public/boceto/<rubro>/<caracter>-<pieza>.webp`.
 *
 *   node scripts/arte/render.mjs                        todo
 *   node scripts/arte/render.mjs inmobiliaria calida    solo eso
 *   PRUEBA=1 node scripts/arte/render.mjs ...           chico, en .pruebas/arte
 *
 * No hay fotos ni imágenes generadas con IA: cada escena es geometría y luz
 * (`escenas.glsl`) con los colores de `src/lib/boceto/paletas.ts`.
 */
import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";
import { caracteres, paletas, rubrosConEscena } from "../../src/lib/boceto/paletas.ts";

const [soloRubro = "todos", soloCaracter = "todos", soloPieza] = process.argv.slice(2);
const prueba = !!process.env.PRUEBA;
const frag = await readFile(new URL("./escenas.glsl", import.meta.url), "utf8");
const linear = (hex) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });

// `alta` para el celular y los recortes, `ancha` para escritorio, y tres piezas.
const piezas = [
  { id: "alta", variant: 0, w: 1120, h: 1400 },
  { id: "ancha", variant: 0, w: 1760, h: 1100 },
  { id: "1", variant: 1, w: 720, h: 720 },
  { id: "2", variant: 2, w: 720, h: 720 },
  { id: "3", variant: 3, w: 720, h: 720 },
];

/** En las atrevidas el objeto va recortado, salvo en las escenas de exterior. */
const recortada = (rubro, caracter, variant) =>
  caracter === "atrevida" && rubro !== "inmobiliaria" && !(rubro === "comercio" && variant === 0);

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"],
});
const page = await browser.newPage();
page.on("console", (m) => console.log("gl:", m.text().slice(0, 1200)));
await page.setContent("<canvas></canvas>");
await page.evaluate((src) => {
  const canvas = document.querySelector("canvas");
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, premultipliedAlpha: true, alpha: true });
  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_float_blend");
  const compile = (type, code) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.log(gl.getShaderInfoLog(s));
    return s;
  };
  const vertex = compile(
    gl.VERTEX_SHADER,
    "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}",
  );
  const link = (code) => {
    const p = gl.createProgram();
    gl.attachShader(p, vertex);
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, code));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.log("link", gl.getProgramInfoLog(p));
    return p;
  };
  const scene = link(src);
  const final = link(`#version 300 es
precision highp float;uniform sampler2D T;uniform float N;out vec4 O;
void main(){vec4 c=texelFetch(T,ivec2(gl_FragCoord.xy),0)/N;float a=max(c.a,1e-4);vec3 x=clamp(c.rgb/a,0.,1.);
x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));O=vec4(x*c.a,c.a);}`);
  window.render = ({ w, h, escena, variant, caracter, colores, muestras }) => {
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h);
    // Las texturas flotantes no se filtran: sin NEAREST se leen en cero.
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(scene);
    const u = (n) => gl.getUniformLocation(scene, n);
    gl.uniform2f(u("R"), w, h);
    gl.uniform1i(u("E"), escena);
    gl.uniform1i(u("V"), variant);
    gl.uniform1i(u("C"), caracter);
    for (const [n, c] of Object.entries(colores)) gl.uniform3fv(u(n), c);
    gl.enable(gl.SCISSOR_TEST);
    const tile = 140;
    for (let i = 0; i < muestras; i++) {
      gl.uniform2f(u("J"), ((i * 0.7548) % 1) - 0.5, ((i * 0.5698) % 1) - 0.5);
      for (let y = 0; y < h; y += tile) {
        gl.scissor(0, y, w, tile);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.finish();
      }
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(final);
    gl.uniform1f(gl.getUniformLocation(final, "N"), muestras);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.deleteTexture(tex);
    gl.deleteFramebuffer(fb);
    return canvas.toDataURL("image/png");
  };
}, frag);

const started = Date.now();
for (const [escena, rubro] of rubrosConEscena.entries()) {
  if (soloRubro !== "todos" && soloRubro !== rubro) continue;
  for (const [ci, caracter] of caracteres.entries()) {
    if (soloCaracter !== "todos" && soloCaracter !== caracter) continue;
    const c = paletas[rubro][caracter];
    for (const pieza of piezas) {
      if (soloPieza && soloPieza !== pieza.id) continue;
      const k = prueba ? 0.3 : 1;
      const url = await page.evaluate((o) => window.render(o), {
        w: Math.round(pieza.w * k),
        h: Math.round(pieza.h * k),
        escena,
        variant: pieza.variant,
        caracter: ci,
        muestras: prueba ? 3 : 14,
        colores: { cF: linear(c.fondo), cT: linear(c.tinta), cA: linear(c.acento), cS: linear(c.suave), cH: linear(c.hondo) },
      });
      const png = Buffer.from(url.split(",")[1], "base64");
      const dir = prueba ? `.pruebas/arte/${rubro}` : `public/boceto/${rubro}`;
      await mkdir(dir, { recursive: true });
      const out = `${dir}/${caracter}-${pieza.id}.webp`;
      if (prueba) {
        await sharp(png).webp({ quality: 85 }).toFile(out);
        continue;
      }
      let base = png;
      if (!recortada(rubro, caracter, pieza.variant)) {
        // Grano fino, para que los degradados no se vean digitales.
        const { width, height } = await sharp(png).metadata();
        const noise = await sharp({
          create: { width, height, channels: 3, background: "#808080", noise: { type: "gaussian", mean: 128, sigma: 26 } },
        })
          .removeAlpha()
          .ensureAlpha(0.22)
          .png()
          .toBuffer();
        base = await sharp(png)
          .flatten({ background: c.fondo })
          .composite([{ input: noise, blend: "soft-light" }])
          .png()
          .toBuffer();
      }
      await sharp(base).webp({ quality: 78, alphaQuality: 88, effort: 6 }).toFile(out);
      const small = pieza.id === "alta" ? 640 : pieza.id === "ancha" ? 960 : 400;
      await sharp(base).resize({ width: small }).webp({ quality: 74, alphaQuality: 85, effort: 6 }).toFile(out.replace(".webp", "-s.webp"));
    }
  }
  console.log(rubro, `${Math.round((Date.now() - started) / 1000)} s`);
}
await browser.close();
