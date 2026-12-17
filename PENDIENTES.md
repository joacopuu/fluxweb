# PENDIENTES

Lo que necesita una acción o una decisión del equipo, ordenado por cuánto ayuda a vender.

## 1. Publicado (17/12/2026)

El sitio nuevo está en línea: https://fluxweb-v2.joaquinpugatrossero.workers.dev. La medición está conectada. Para publicar cambios: `npm run deploy` (si la sesión venció, antes `npx wrangler login`).

## 2. Para vender más

1. **Crear el token para leer la medición** (permiso «Account Analytics: Read»), en el panel de Cloudflare. La medición quedó conectada y acepta eventos, pero todavía nadie leyó un dato guardado: conviene comprobarlo cuanto antes. Hay un evento rotulado `prueba` del 17/12/2026 para reconocerlo. Cómo leerlos: `README.md`, «Medición».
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
