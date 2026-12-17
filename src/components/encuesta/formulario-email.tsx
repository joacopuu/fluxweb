"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { site } from "@/config/site";
import { waLink } from "@/config/whatsapp";
import { isContact } from "@/lib/contact";
import { medir } from "@/lib/medir";
import "./encuesta.css";

type Estado = { tipo: "quieto" | "enviando" | "enviado" } | { tipo: "error"; mensaje: string };

/**
 * La salida por email. Pide lo mínimo para poder responder. Si el envío
 * todavía no está conectado (falta `RESEND_API_KEY`), el mismo formulario abre
 * el correo de la persona con todo escrito: nunca se pierde una consulta.
 */
export function FormularioEmail({
  desde,
  mensajeFijo,
  introduccion,
}: {
  desde: string;
  /** El resumen del boceto. Si no está, la persona escribe el mensaje. */
  mensajeFijo?: string;
  introduccion?: string;
}) {
  const id = useId();
  const [nombre, setNombre] = useState("");
  const [contacto, setContacto] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [web, setWeb] = useState("");
  const [falta, setFalta] = useState<Record<string, string>>({});
  const [estado, setEstado] = useState<Estado>({ tipo: "quieto" });
  const [conectado, setConectado] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/contacto")
      .then((r) => r.json())
      .then((d: { email?: boolean }) => setConectado(Boolean(d.email)))
      .catch(() => setConectado(false));
  }, []);

  const cuerpo = mensajeFijo ?? mensaje.trim();
  const correo = `mailto:${site.email}?subject=${encodeURIComponent(`Consulta de ${nombre.trim() || "la web"}`)}&body=${encodeURIComponent(
    `${cuerpo}\n\n${nombre.trim()}\n${contacto.trim()}`,
  )}`;

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const f: Record<string, string> = {};
    if (nombre.trim().length < 2) f.nombre = "Decinos cómo te llamás.";
    if (!isContact(contacto)) f.contacto = "Necesitamos un email o un teléfono para responderte.";
    if (!mensajeFijo && mensaje.trim().length < 5) f.mensaje = "Contanos aunque sea una línea.";
    setFalta(f);
    const primero = Object.keys(f)[0];
    if (primero) {
      document.getElementById(`${id}-${primero}`)?.focus();
      return;
    }
    medir("email", { desde });
    if (conectado === false) {
      window.location.href = correo;
      return;
    }
    setEstado({ tipo: "enviando" });
    try {
      const r = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, contacto, mensaje: cuerpo, web }),
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; codigo?: string };
      if (r.ok && d.ok) return setEstado({ tipo: "enviado" });
      setEstado({
        tipo: "error",
        mensaje:
          d.codigo === "limite"
            ? "Nos llegaron muchos mensajes desde tu conexión y este no salió."
            : "El mensaje no salió.",
      });
    } catch {
      setEstado({ tipo: "error", mensaje: "El mensaje no salió: no hay conexión." });
    }
  };

  if (estado.tipo === "enviado")
    return (
      <p role="status" className="t-sub swap-in">
        Listo, {nombre.trim().split(" ")[0]}. Ya lo tenemos.
      </p>
    );

  const campo = (k: string) => ({
    id: `${id}-${k}`,
    "aria-invalid": Boolean(falta[k]) || undefined,
    "aria-describedby": falta[k] ? `${id}-${k}-error` : undefined,
    className: "taller-campo",
  });
  const error = (k: string) =>
    falta[k] ? (
      <p id={`${id}-${k}-error`} className="mt-1.5 text-[0.9375rem] text-danger">
        {falta[k]}
      </p>
    ) : null;

  return (
    <form onSubmit={enviar} noValidate aria-label="Escribinos por email" className="grid gap-4">
      {introduccion ? <p className="t-body text-muted">{introduccion}</p> : null}
      <div>
        <label htmlFor={`${id}-nombre`} className="t-small mb-1.5 block">
          Tu nombre
        </label>
        <input {...campo("nombre")} value={nombre} maxLength={80} autoComplete="name" onChange={(e) => setNombre(e.target.value)} />
        {error("nombre")}
      </div>
      <div>
        <label htmlFor={`${id}-contacto`} className="t-small mb-1.5 block">
          Tu email o teléfono
        </label>
        <input
          {...campo("contacto")}
          value={contacto}
          maxLength={120}
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          onChange={(e) => setContacto(e.target.value)}
        />
        {error("contacto")}
      </div>
      {mensajeFijo ? null : (
        <div>
          <label htmlFor={`${id}-mensaje`} className="t-small mb-1.5 block">
            Qué tenés en mente
          </label>
          <textarea
            {...campo("mensaje")}
            rows={4}
            value={mensaje}
            maxLength={1500}
            onChange={(e) => setMensaje(e.target.value)}
            className="taller-campo resize-y"
          />
          {error("mensaje")}
        </div>
      )}
      {/* Campo trampa. Si viene completo, el mensaje llega igual, marcado. */}
      <div className="hp" aria-hidden="true">
        <label>
          Sitio web
          <input type="text" tabIndex={-1} autoComplete="off" value={web} onChange={(e) => setWeb(e.target.value)} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" className="btn btn-primary" disabled={estado.tipo === "enviando"}>
          {estado.tipo === "enviando" ? "Enviando" : conectado === false ? "Abrir mi correo" : "Enviar"}
        </button>
        <p className="t-small max-w-[34ch] text-muted">
          {conectado === false ? "Se abre tu correo con el mensaje escrito. " : null}
          Usamos tus datos solo para responderte.{" "}
          <Link href="/privacidad" className="link link-on">
            Privacidad
          </Link>
        </p>
      </div>
      <div role="alert">
        {estado.tipo === "error" ? (
          <p className="t-body text-danger">
            {estado.mensaje}{" "}
            <a href={correo} className="link link-on">
              Mandalo desde tu correo
            </a>{" "}
            o{" "}
            <a href={waLink(cuerpo)} target="_blank" rel="noopener noreferrer" className="link link-on">
              por WhatsApp
            </a>
            : llega igual.
          </p>
        ) : null}
      </div>
    </form>
  );
}
