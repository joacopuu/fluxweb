import { z } from "zod";

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/** Un email, o un teléfono con al menos ocho dígitos. */
export function isContact(value: string) {
  const v = value.trim();
  if (EMAIL.test(v)) return true;
  return /^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 8;
}

export function isEmail(value: string) {
  return EMAIL.test(value.trim());
}

/** Lo que manda la salida por email. Lo validan el cliente y la ruta. */
export const consultaSchema = z.object({
  nombre: z.string().trim().min(2).max(80),
  contacto: z.string().trim().max(120).refine(isContact),
  mensaje: z.string().trim().min(5).max(2400),
  /** Campo trampa: las personas no lo ven. Si viene completo, el mensaje se
   *  marca como posible spam, pero se envía igual. */
  web: z.string().max(200).optional().default(""),
});
