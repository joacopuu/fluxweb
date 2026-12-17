# PENDIENTES

Lo que necesita una acción o una decisión del equipo, ordenado por cuánto ayuda a vender.

## 1. Publicar (frena todo lo demás)

**La sesión de Wrangler venció el 17/12/2026 y el encargo pedía no iniciar otra.** El sitio en línea sigue siendo el anterior, con los bugs. Para publicar lo nuevo:

```bash
npx wrangler login
```

```bash
npm run deploy
```

Después, revisar en vivo:

```bash
BASE_URL=https://fluxweb-v2.joaquinpugatrossero.workers.dev npx playwright test
```

## 2. Para vender más

1. **Habilitar Analytics Engine** en el panel de Cloudflare (Workers y Pages), antes de publicar. Sin eso el sitio anda igual, pero no van a saber en qué pregunta se va la gente. Cómo leerlo: `README.md`, «Medición».
2. **Marcar los navegadores del equipo** entrando una vez a `/?equipo=1`, para no contarse.
3. **Dominio propio.** El enlace que comparten los clientes dice `workers.dev`, y resta confianza.
4. **`RESEND_API_KEY` y `CONTACT_FROM_EMAIL`** con `npx wrangler secret put`. Sin la clave, el formulario abre el correo de la persona con el mensaje escrito: no se pierde nada, pero es un paso más.
5. **Un testimonio real** de Mirande o de BeClean. Es lo que más falta para quien duda. No inventamos ninguno.

## 3. Para confirmar

6. **«Somos tres. El que te contesta es el que la hace.»** y **«Hablás con quien la hace»**: confirmar que se sostiene con más volumen.
7. **Los textos de los bocetos** (`COPY.md`) son de ejemplo y los escribimos nosotros. Conviene que alguien los lea entero una vez.
8. **Privacidad.** Se actualizó con la encuesta y la medición, pero no la revisó nadie con formación legal.

## 4. Pruebas que no pudimos hacer

9. **Un iPhone y un Android de verdad**, entrando desde Instagram: tocar, escribir el nombre con el teclado abierto, deslizar. Se probó en Chrome y en el WebKit de Playwright, que no tienen teclado en pantalla.
10. **Un lector de pantalla real** (VoiceOver o TalkBack). La estructura, los nombres y el foco están probados de forma automática.
11. **Envío de email** de punta a punta: falta la clave.

## 5. Qué quedó viejo en `FluxWeb_Perfil.md`

No se editó, como pedía el encargo.

- §4, **Plazos** («una landing, 2–3 semanas; un catálogo, 4–8»), «4 etapas con fecha» y «media hora de charla»: ya no van.
- §2 y §3: Mirande tiene 33 propiedades publicadas, no 31.
- §3: la respuesta «Lo hago con Wix → se nota» nombra una marca ajena; en el sitio es «Me la hago yo en un rato».
- §9: el portfolio ya tiene `og:image` y WhatsApp.
- Falta el dato nuevo más importante: la encuesta, y el teléfono principal (351 651 8107).
