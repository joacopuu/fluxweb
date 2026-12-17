import { site } from "@/config/site";
import { consultaSchema, isEmail } from "@/lib/contact";

export const dynamic = "force-dynamic";

/**
 * Ningún control de acá descarta un mensaje en silencio: o se envía, o se le
 * avisa a la persona y se le ofrecen otras salidas con el texto ya escrito.
 *
 * Límite por IP en memoria del proceso: 20 envíos cada 10 minutos. Es generoso
 * a propósito, porque en los celulares mucha gente comparte la misma IP.
 */
const LIMITE = { max: 20, ventana: 10 * 60 * 1000 };
const intentos = new Map<string, { cuenta: number; vence: number }>();

function excedido(clave: string) {
  const ahora = Date.now();
  const previo = intentos.get(clave);
  if (!previo || ahora > previo.vence) {
    if (intentos.size > 5000) intentos.clear();
    intentos.set(clave, { cuenta: 1, vence: ahora + LIMITE.ventana });
    return false;
  }
  previo.cuenta += 1;
  return previo.cuenta > LIMITE.max;
}

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const escapar = (t: string) =>
  t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

/** El formulario pregunta si el envío por email está conectado. */
export async function GET() {
  return json({ email: Boolean(process.env.RESEND_API_KEY) });
}

export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return json({ ok: false, codigo: "invalido" }, 400);
  }
  const leido = consultaSchema.safeParse(cuerpo);
  if (!leido.success) return json({ ok: false, codigo: "invalido" }, 400);
  const c = leido.data;

  // El campo trampa completo es una sospecha, no una prueba: un autocompletador
  // también lo puede llenar. Se marca en el asunto y lo decide una persona.
  const dudoso = c.web !== "";

  const ip =
    request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconocida";
  if (excedido(ip)) return json({ ok: false, codigo: "limite" }, 429);

  const clave = process.env.RESEND_API_KEY;
  if (!clave) return json({ ok: false, codigo: "sin_conectar" }, 503);

  const filas: [string, string][] = [
    ["Nombre", c.nombre],
    ["Contacto", c.contacto],
    ["Mensaje", c.mensaje],
  ];
  // Resend por fetch: sin SDK, anda igual en el runtime de Workers.
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || "FluxWeb <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO_EMAIL || site.email],
      subject: `${dudoso ? "[¿Spam?] " : ""}Consulta web de ${c.nombre.replace(/[\r\n]+/g, " ")}`,
      text: filas.map(([k, v]) => `${k}: ${v}`).join("\n\n"),
      html: `<table cellpadding="8" style="font-family:system-ui,sans-serif;font-size:15px;border-collapse:collapse">${filas
        .map(
          ([k, v]) =>
            `<tr><td style="color:#67683d;vertical-align:top"><strong>${k}</strong></td><td style="white-space:pre-wrap">${escapar(v)}</td></tr>`,
        )
        .join("")}</table>`,
      ...(isEmail(c.contacto) ? { reply_to: c.contacto.trim() } : {}),
    }),
  }).catch(() => null);

  if (!r?.ok) return json({ ok: false, codigo: "no_salio" }, 502);
  return json({ ok: true });
}
