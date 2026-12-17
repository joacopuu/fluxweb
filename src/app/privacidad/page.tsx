import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacidad",
  description:
    "Qué pasa con lo que escribís en FluxWeb: tu boceto se queda en tu navegador y solo nos llega lo que vos mandás.",
  alternates: { canonical: "/privacidad" },
};

const sections = [
  {
    title: "Cuando armás tu web",
    body: [
      "Lo que contestás se queda en tu navegador: el rubro, el nombre de tu negocio y todo lo demás. Lo guardamos ahí mismo para que puedas seguir después, y se borra si borrás los datos del sitio.",
      "El enlace a tu boceto lleva tus respuestas después del símbolo #. Esa parte de un enlace no se envía a ningún servidor, tampoco al nuestro. La ve solamente quien reciba el enlace.",
    ],
  },
  {
    title: "Qué datos nos llegan",
    body: [
      "Solo los que nos mandás vos. Si tocás «Quiero esta web», se abre tu WhatsApp con un mensaje escrito y lo enviás vos. Si usás el formulario de email, recibimos tu nombre, tu email o teléfono y tu mensaje.",
      "Los usamos para responderte y, si avanzamos, para armarte un presupuesto. No te mandamos publicidad ni se los pasamos a nadie.",
    ],
  },
  {
    title: "Qué contamos",
    body: [
      "Para mejorar el sitio contamos cuántas veces se abre la encuesta, desde qué sección, qué opciones se eligen, cuántas se terminan, se comparten o siguen por WhatsApp, y si fue desde un celular o una computadora.",
      "Son números sueltos: no usamos cookies, no guardamos tu dirección IP ni un identificador tuyo, y nunca contamos lo que escribís. Si tu navegador pide que no lo rastreen, no contamos nada.",
    ],
  },
  {
    title: "Con quién se comparten",
    body: [
      "El sitio y esos números están en Cloudflare, que procesa datos técnicos de cada visita (como la dirección IP) para servir las páginas y protegerlas. Si mandás un email desde el formulario, viaja por Resend. WhatsApp e Instagram tienen sus propias reglas.",
    ],
  },
  {
    title: "Cuánto tiempo los guardamos",
    body: [
      "Los mensajes, mientras dure la conversación y, si trabajamos juntos, mientras dure el proyecto. Si la consulta no avanza, los borramos cuando nos lo pidas. Los números se borran solos a los tres meses.",
    ],
  },
  {
    title: "Tus derechos",
    body: [
      "Podés pedirnos en cualquier momento que te mostremos, corrijamos o borremos tus datos, como establece la Ley 25.326 de Protección de Datos Personales de Argentina. La Agencia de Acceso a la Información Pública es el órgano de control ante el que podés reclamar.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main
      id="contenido"
      data-skin="crema"
      data-zone-skin="crema"
      data-zone-wa="general"
      className="bg-bg pb-[var(--section)] pt-[calc(var(--nav-h)+clamp(2rem,6vw,5rem))] text-ink"
    >
      <div className="wrap grid-12 gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <h1 className="t-display">
            Privacidad, sin letra <em>chica</em>.
          </h1>
          <p className="t-lead mt-6 max-w-[36ch] text-muted">
            Armar tu web no nos manda nada. Lo que nos llega es lo que decidís mandarnos.
          </p>
          <p className="t-small mt-6 text-muted">Última actualización: 17 de diciembre de 2026.</p>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          {sections.map((section) => (
            <section key={section.title} className="border-t border-line py-8 first:border-t-0 first:pt-0">
              <h2 className="t-sub">{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="t-body measure mt-4 text-muted">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
          <section className="border-t border-line py-8">
            <h2 className="t-sub">Cómo escribirnos por este tema</h2>
            <p className="t-body measure mt-4 text-muted">
              A{" "}
              <a href={`mailto:${site.email}`} className="link link-on text-ink">
                {site.email}
              </a>
              . Somos {site.name}, un estudio de diseño y desarrollo web de Córdoba, Argentina.{" "}
              <Link href="/#contacto" className="link link-on text-ink">
                Volver al contacto
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
