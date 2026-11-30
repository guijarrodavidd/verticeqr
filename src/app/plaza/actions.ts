"use server";

import { redirect } from "next/navigation";
import { crearLead } from "@/lib/leads";
import { calcularPrioridad, PREGUNTAS } from "./preguntas";

// Guarda la solicitud de plaza de la Implantación como lead (origen "plaza"): sale en /app/leads y en la hoja de
// Google. Nombre, teléfono y ciudad del hotel son obligatorios; el email es opcional.
export async function enviarSolicitud(formData: FormData) {
  const volver = (error: string) => redirect(`/plaza?error=${error}#formulario`);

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
    `PRIORIDAD ${prioridad.toUpperCase()} (${puntos} de 9)`,
    `Solicitud de plaza (Implantación con Héctor): ${hotel} (${ciudad}).`,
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
      origen: "plaza",
    });
  } catch (err) {
    console.error("[plaza] no se pudo guardar el lead", err);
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
          recurso: "Solicitud de plaza · Implantación con Héctor",
          slug: "plaza",
          prioridad,
          puntos,
          ...respuestas,
          tareas,
        }),
        signal: AbortSignal.timeout(5000),
      });
    } catch (err) {
      console.error("[plaza] no se pudo enviar a Google Sheets", err);
    }
  }

  redirect("/plaza/gracias");
}
