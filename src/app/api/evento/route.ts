import { getCloudflareContext } from "@opennextjs/cloudflare";
import { z } from "zod";
import { eventos } from "@/lib/medir";

export const dynamic = "force-dynamic";

const corto = z
  .string()
  .max(40)
  .regex(/^[\w\-./ áéíóúñ]*$/i)
  .optional()
  .default("");

// Solo opciones conocidas y cortas. Nada de lo que la persona escribe tiene
// lugar acá, ni siquiera por error: lo que no encaja se descarta.
const esquema = z.object({
  evento: z.enum(eventos),
  desde: corto,
  paso: corto,
  valor: corto,
  rubro: corto,
  ancho: z.enum(["celular", "escritorio"]).optional().default("celular"),
});

type Conjunto = { writeDataPoint: (p: { indexes?: string[]; blobs?: string[]; doubles?: number[] }) => void };

/**
 * Guarda un evento en Analytics Engine (binding `EVENTOS`), sin IP, sin
 * cookies y sin identificador de persona. Si el binding no está, queda en los
 * registros del Worker. Cómo leerlo: README.md, «Medición».
 */
export async function POST(request: Request) {
  const leido = esquema.safeParse(await request.json().catch(() => null));
  if (!leido.success) return new Response(null, { status: 400 });
  const e = leido.data;
  let conjunto: Conjunto | undefined;
  try {
    conjunto = (getCloudflareContext().env as unknown as { EVENTOS?: Conjunto }).EVENTOS;
  } catch {
    // Fuera de Workers (`next start`): no hay bindings.
  }
  if (conjunto) {
    conjunto.writeDataPoint({
      indexes: [e.evento],
      blobs: [e.evento, e.desde, e.paso, e.valor, e.rubro, e.ancho],
      doubles: [1],
    });
  } else if (process.env.NODE_ENV === "production") {
    console.log(JSON.stringify({ medicion: e }));
  }
  return new Response(null, { status: 204 });
}
