# FluxWeb · sitio

El sitio del estudio, armado alrededor de una encuesta donde la web de cada persona se construye sola mientras contesta. Next.js 16 (App Router), TypeScript estricto, Tailwind 4, GSAP, Lenis y Motion, publicado en Cloudflare Workers con `@opennextjs/cloudflare`.

Documentos que acompañan al código:

- [`DESIGN.md`](DESIGN.md): concepto, sistema de diseño, sistema de motion, referencias y componentes.
- [`COPY.md`](COPY.md): todo el texto del sitio.
- [`PENDIENTES.md`](PENDIENTES.md): lo que necesita una acción del equipo.
- [`PROGRESO.md`](PROGRESO.md): bitácora de la construcción y resultados de QA.

## Correrlo

Hace falta Node 20 o más nuevo.

```bash
npm install
```

```bash
npm run dev
```

Abre en http://localhost:3000.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Desarrollo con recarga. |
| `npm run build` | Build de producción de Next. |
| `npm run lint` | ESLint. |
| `npm run typecheck` | TypeScript sin emitir. |
| `npm test` | Pruebas automáticas sobre el build (primero `npm run build`). Con `BASE_URL=https://…` corren contra un sitio publicado. |
| `npm run preview` | Build con OpenNext y vista previa local **con el runtime de Workers** (http://localhost:8787). Es la prueba que vale antes de publicar. |
| `npm run deploy` | Build y publicación en Cloudflare. Se niega si el Worker no se llama `fluxweb-v2`. |
| `npm run cf-typegen` | Genera los tipos de los bindings de Cloudflare. |

## Variables de entorno

Están descritas en [`.env.example`](.env.example). Para desarrollo van en `.env.local`; para `npm run preview`, en `.dev.vars`; en producción se cargan como secretos:

```bash
npx wrangler secret put RESEND_API_KEY
```

```bash
npx wrangler secret put CONTACT_FROM_EMAIL
```

| Variable | Para qué | Si falta |
|---|---|---|
| `RESEND_API_KEY` | Enviar el formulario por email. | El formulario ofrece solo la salida por WhatsApp. No se rompe nada. |
| `CONTACT_FROM_EMAIL` | Remitente verificado en Resend. | Usa `onboarding@resend.dev`, que solo entrega a la casilla dueña de la cuenta de Resend. |
| `CONTACT_TO_EMAIL` | A dónde llegan las consultas. | Van a `fluxwebpages@gmail.com`. |
| `NEXT_PUBLIC_SITE_URL` | URL pública. **Se lee en el build** (canónica, Open Graph, sitemap). | Usa el valor por defecto de `src/config/site.ts`. |
| `NEXT_PUBLIC_CF_BEACON_TOKEN` | Cloudflare Web Analytics (sin cookies). | No se carga ningún script de medición. |

## Publicar en Cloudflare

El Worker se llama **`fluxweb-v2`** (en `name` y en `WORKER_SELF_REFERENCE` de [`wrangler.jsonc`](wrangler.jsonc)). El sitio anterior es el Worker `fluxweb`: no cambiar el nombre, porque lo pisaría.

```bash
npx wrangler login
```

```bash
npm run deploy
```

Publicado desde el 13/11/2026 en **https://fluxweb-v2.joaquinpugatrossero.workers.dev**. Esa URL es el valor por defecto de `src/config/site.ts`; si el sitio pasa a otra dirección, definir `NEXT_PUBLIC_SITE_URL` y volver a publicar, para que la canónica y las `og:image` apunten al lugar correcto.

## Medición

Sin cookies, sin IP y sin identificadores: se cuenta qué pasó, nunca quién. Los nombres de los eventos están en [`src/lib/medir.ts`](src/lib/medir.ts), los guarda [`src/app/api/evento/route.ts`](src/app/api/evento/route.ts) en **Analytics Engine** (conjunto `fluxweb_eventos`, se borra solo a los tres meses).

**La primera vez** hay que habilitar Analytics Engine en el panel de Cloudflare (Workers y Pages). Si no está habilitado, `npm run deploy` publica igual, sin medición, y lo avisa.

**Para no contarse a ustedes mismos:** entrar una vez a `/?equipo=1` en cada navegador del equipo (`/?equipo=0` lo deshace).

| Columna | Qué guarda |
|---|---|
| `blob1` | evento: `encuesta_vista`, `encuesta_empezada`, `encuesta_paso`, `encuesta_terminada`, `encuesta_compartida`, `boceto_abierto`, `whatsapp`, `email` |
| `blob2` | desde dónde: `portada`, `flotante`, `servicio_…`, `duda_…`, `caso_…`, `contacto`, `enlace`… |
| `blob3` y `blob4` | paso y opción elegida |
| `blob5` | rubro |
| `blob6` | `celular` o `escritorio` |

Se lee con SQL. Hace falta un token de API con permiso «Account Analytics: Read»:

```bash
curl "https://api.cloudflare.com/client/v4/accounts/$CUENTA/analytics_engine/sql" -H "Authorization: Bearer $TOKEN" -d "SELECT blob1 AS evento, SUM(_sample_interval) AS veces FROM fluxweb_eventos WHERE timestamp > NOW() - INTERVAL '7' DAY GROUP BY evento ORDER BY veces DESC"
```

Las tres consultas que importan (cambiar lo que va después de `-d`):

- **El embudo:** la de arriba. Empezadas sobre vistas, terminadas sobre empezadas, WhatsApp sobre terminadas.
- **En qué pregunta se van:** `SELECT blob3 AS paso, SUM(_sample_interval) AS veces FROM fluxweb_eventos WHERE blob1 = 'encuesta_paso' GROUP BY paso ORDER BY veces DESC`
- **Qué entrada trae consultas:** `SELECT blob2 AS desde, SUM(_sample_interval) AS veces FROM fluxweb_eventos WHERE blob1 = 'whatsapp' GROUP BY desde ORDER BY veces DESC`

## Estructura

```
src/
  app/
    page.tsx                la home
    boceto/                 la página que abre el enlace compartido
    trabajos/[slug]/        página de cada caso
    privacidad/             política de privacidad
    api/contacto/           envío por email (zod, Resend por fetch)
    api/evento/             medición
  content/
    rubros.ts               todo lo que dice cada boceto, y las respuestas de la encuesta
    cases.ts, services.ts, audiences.ts, home.ts
  components/
    boceto/                 la web de muestra: composición (tsx), estilos (css) y tipografías
    encuesta/               la encuesta: taller, pista deslizable, frase, final, entradas
    sections/ layout/ ui/ brand/
  lib/boceto/
    estado.ts               de las respuestas al boceto, el mensaje y el enlace
    encuesta.ts             la encuesta como una sola, compartida por todas las entradas
    paletas.ts              28 paletas: rubro por carácter
  lib/medir.ts              eventos
scripts/
  arte/                     las escenas de los bocetos (WebGL) y su render
  publicar.mjs              `npm run deploy`
  og.mjs, capturas-caso.mjs imágenes para compartir y del caso propio
  copy.mjs                  arma COPY.md
pruebas/                    Playwright
public/boceto/              las escenas renderizadas
```

## Cómo agregar un rubro a la encuesta

1. **Contenido:** un objeto en [`src/content/rubros.ts`](src/content/rubros.ts) y su lugar en `ordenRubros`.
2. **Colores:** cuatro paletas en [`src/lib/boceto/paletas.ts`](src/lib/boceto/paletas.ts). Las pruebas avisan si algo no se lee.
3. **Escena:** una función en [`scripts/arte/escenas.glsl`](scripts/arte/escenas.glsl), con una variante principal y tres piezas. `PRUEBA=1 node scripts/arte/render.mjs <rubro>` la dibuja en chico; sin `PRUEBA`, en calidad final.

Cambiar una paleta obliga a volver a renderizar ese rubro.

## Cómo agregar un caso

1. **Imágenes.** Guardarlas en `public/work/<slug>/`, en WebP. Escritorio: 2400×1500. Celular: 780×1688. Cada captura se usa una sola vez en todo el sitio.
2. **Contenido.** Sumar un objeto al array `cases` de [`src/content/cases.ts`](src/content/cases.ts). El tipo `CaseStudy` dice qué lleva cada campo; copiar un caso existente es lo más rápido.
3. **Piel.** En [`src/app/globals.css`](src/app/globals.css), agregar un bloque `[data-skin="<nombre>"]` con los seis colores del cliente (fondo, fondo elevado, texto, apagado, acento y línea) y usar ese nombre en el campo `skin` del caso. Sumar la misma paleta a `ogPalettes` en [`src/lib/og.tsx`](src/lib/og.tsx) para su `og:image`.
4. **Mensaje de WhatsApp.** Agregar una clave en `waMessages` de [`src/config/whatsapp.ts`](src/config/whatsapp.ts) y usarla en el campo `wa`.

Con eso el caso aparece solo en la home (si tiene `clip`), en `/trabajos/<slug>`, en el sitemap y en el footer. El titular «Dos sitios en línea» cuenta los casos con sitio publicado, así que se actualiza solo.

Para el clip de la home: un MP4 H.264 sin audio, de hasta 1 MB, más un póster WebP del primer cuadro.

## Cómo agregar un servicio

Sumar un objeto al array `services` de [`src/content/services.ts`](src/content/services.ts). `name` completa la frase «Quiero…» y `datos` es lo que la encuesta ya sabe si la abren desde ahí.

## Cómo cambiar un texto

Todo el texto vive en `src/content/` y `src/config/`. [`COPY.md`](COPY.md) es la versión para leer de corrido; se rehace con `node scripts/copy.mjs`.

## Dos decisiones técnicas que conviene conocer

- **Las pieles.** Cada sección declara `data-zone-skin`. Un observador (`ZoneWatcher`) aplica en `<html>` la de la sección que cruza el centro de la pantalla, y los colores, registrados con `@property`, se interpolan.
- **Qué se carga y cuándo.** El hero no depende de JavaScript para mostrarse. ScrollTrigger, SplitText, el portal y la encuesta se cargan cuando hacen falta (primer scroll o cercanía a la pantalla), y las secciones debajo del pliegue usan `content-visibility: auto`. El porqué está en `DESIGN.md` §7.

## Licencias de terceros

- **Glyph Portal** © 2026 Christian Katzmann, MIT. El aviso está en [`src/components/ui/glyph-portal.tsx`](src/components/ui/glyph-portal.tsx).
- **Tilted Grid Hero**, de ruixen.ui (21st.dev), adaptado en [`src/components/ui/tilted-grid-hero.tsx`](src/components/ui/tilted-grid-hero.tsx).
- Tipografías Playfair Display, Geist y Geist Mono, y las de los bocetos (Host Grotesk, Young Serif, Figtree, Archivo, Cormorant y Jost): SIL Open Font License 1.1.
