"use server";

import { redirect } from "next/navigation";
import { crearLead } from "@/lib/leads";
import { calcularPrioridad, PREGUNTAS } from "./preguntas";

// Guarda el cuestionario de «analizamos tu caso» como lead (origen "analisis:<recurso>"): sale en /app/leads y en la
// hoja de Google. Nombre, teléfono y ciudad del hotel son obligatorios; el email es opcional.
export async function enviarAnalisis(formData: FormData) {
  // De qué recurso viene, para saber qué le ha servido. Solo letras, números y guiones.
  const desde = String(formData.get("desde") ?? "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
  const volver = (error: string) => redirect(`/analisis?error=${error}${desde ? `&desde=${desde}` : ""}#formulario`);

  if (String(formData.get("hp") ?? "").trim() !== "") volver("campos");

  const hotel = String(formData.get("hotel") ?? "").trim();
  if (!hotel) volver("hotel");
  const ciudad = String(formData.get("ciudad") ?? "").trim();
  if (!ciudad) volver("ciudad");
  // Las preguntas de su dolor ya van con un clic; el texto es para que cuente más si quiere.
  const tareas = String(formData.get("tareas") ?? "").trim().slice(0, 3000);
  const nombre = String(formData.get("nombre") ?? "").trim();
  if (!nombre) volver("nombre");
  const telefono = String(formData.get("telefono") ?? "").trim();
  if (telefono.replace(/\D/g, "").length < 9) volver("telefono");

  const respuestas: Record<string, string> = {};
  for (const p of PREGUNTAS) {
    const valores = formData.getAll(p.id).map((v) => String(v).trim()).filter(Boolean);
    if (!valores.length && !p.multiple) volver("campos");
    const otro = p.otro ? String(formData.get(`${p.id}_otro`) ?? "").trim() : "";
    respuestas[p.id] = [valores.join(", ") || "(sin marcar)", otro].filter(Boolean).join(" · ");
  }

  const emailBruto = String(formData.get("email") ?? "").trim();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBruto) ? emailBruto : "";

  const { prioridad, puntos } = calcularPrioridad(respuestas);

  const mensaje = [
    `PRIORIDAD ${prioridad.toUpperCase()} (${puntos} de 5)`,
    `Quiere que analicemos su caso: ${hotel} (${ciudad}). Viene del recurso: ${desde || "(sin recurso)"}.`,
    ...PREGUNTAS.map((p) => `${p.texto} ${respuestas[p.id]}`),
    `Lo que cuenta con sus palabras: ${tareas || "(nada)"}`,
    `Contacto: ${nombre} · ${telefono}${email ? ` · ${email}` : ""}`,
  ].join("\n");

  try {
    await crearLead({
      nombre,
      email,
      telefono,
      empresa: `${hotel} (${ciudad})`,
      sector: respuestas.cargo,
      mensaje,
      origen: desde ? `analisis:${desde}` : "analisis",
    });
  } catch (err) {
    console.error("[analisis] no se pudo guardar el lead", err);
  }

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
          hotel,
          ciudad,
          acepta: "",
          recurso: `Análisis de su caso${desde ? ` · desde ${desde}` : ""}`,
          slug: "analisis",
          prioridad,
          puntos,
          ...respuestas,
          tareas,
        }),
        signal: AbortSignal.timeout(5000),
      });
    } catch (err) {
      console.error("[analisis] no se pudo enviar a Google Sheets", err);
    }
  }

  redirect("/analisis/gracias");
}
