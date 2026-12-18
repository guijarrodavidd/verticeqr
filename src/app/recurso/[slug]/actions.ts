"use server";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { crearLead } from "@/lib/leads";
import { getRecurso, esDeHector } from "@/lib/recursos";
import { altaMailerLite, enlaceRecurso } from "@/lib/mailerlite";

// Aplicación web del Apps Script de la hoja «Leads recursos Vertice» (cuenta de Héctor).
const HOJA_HECTOR =
  process.env.HOJA_HECTOR_URL ??
  "https://script.google.com/macros/s/AKfycbwg7QNuN_iAK0mDh_wxJplv8PAloYnd6hzQt2Yp-bFd8aALLJ_IoPrImZvYVtmhREM/exec";

// Guarda el lead y abre la puerta del recurso. La página de entrega solo se
// ve con la cookie que se pone aquí: sin formulario, no hay recurso.
export async function pedirRecurso(formData: FormData) {
  const slug = String(formData.get("slug") ?? "");
  const recurso = getRecurso(slug);
  if (!recurso) notFound();

  const volver = (error: string) => redirect(`/recurso/${slug}?error=${error}#formulario`);

  // Bot: se le devuelve al formulario sin guardar nada.
  if (String(formData.get("hp") ?? "").trim() !== "") volver("campos");

  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  // El prefijo va en su desplegable; si la persona ya escribe el número con «+», se respeta el suyo.
  const prefijo = String(formData.get("prefijo") ?? "").trim();
  const numeroTel = String(formData.get("telefono") ?? "").trim();
  const telefono = !numeroTel || numeroTel.startsWith("+") || !prefijo ? numeroTel : `${prefijo} ${numeroTel}`;
  const acepta = formData.get("acepta") === "on";

  if (!nombre || !email || !telefono || !acepta) volver("campos");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) volver("email");
  if (numeroTel.replace(/\D/g, "").length < 6) volver("telefono");

  try {
    await crearLead({
      nombre: nombre || "(sin nombre)",
      email,
      telefono,
      mensaje: `Pidió el recurso: ${recurso.titulo}. Acepta recibir información: ${acepta ? "sí" : "no"}.`,
      origen: `recurso:${slug}`,
    });
  } catch (err) {
    // Si la BD falla, el recurso se entrega igual: el error queda en el log.
    console.error("[recurso] no se pudo guardar el lead", slug, err);
  }

  // Copia en Google Sheets, si está configurada (LEADS_SHEET_URL = URL de la
  // aplicación web de Apps Script). Si falla, el lead sigue guardado en la BD.
  const hoja = process.env.LEADS_SHEET_URL;
  if (hoja) {
    try {
      await fetch(hoja, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha: new Date().toISOString(),
          nombre,
          email,
          telefono,
          acepta: acepta ? "sí" : "no",
          recurso: recurso.titulo,
          slug,
          marca: esDeHector(recurso) ? "hector" : "vertice",
        }),
        signal: AbortSignal.timeout(5000),
      });
    } catch (err) {
      console.error("[recurso] no se pudo enviar el lead a Google Sheets", slug, err);
    }
  }

  // Hoja de Héctor (su cuenta de Google): guarda la fila y da de alta en
  // MailerLite desde el script. Solo los recursos con su marca.
  if (esDeHector(recurso)) {
    try {
      await fetch(HOJA_HECTOR, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha: new Date().toISOString(),
          nombre,
          email,
          telefono,
          acepta: "sí",
          recurso: recurso.titulo,
          slug,
          marca: "hector",
        }),
        signal: AbortSignal.timeout(8000),
      });
    } catch (err) {
      console.error("[recurso] no se pudo enviar el lead a la hoja de Héctor", slug, err);
    }
  }

  await altaMailerLite({
    email,
    nombre,
    telefono,
    recurso: recurso.titulo,
    slug,
    enlace: enlaceRecurso(recurso.destino),
    marca: esDeHector(recurso) ? "hector" : "vertice",
  });

  // Para reconocerle si luego abre el diagnóstico y se queda a medias (sale en /app/leads).
  (await cookies()).set("quien", JSON.stringify({ nombre, email, telefono }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  (await cookies()).set(`rec_${slug}`, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/recurso",
    maxAge: 60 * 60 * 24 * 90,
  });
  redirect(`/recurso/${slug}/gracias`);
}
