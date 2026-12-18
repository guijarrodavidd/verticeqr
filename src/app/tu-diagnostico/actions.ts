"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { crearLead } from "@/lib/leads";
import { enviarWhatsAppDiagnostico } from "@/lib/whatsapp-envio";
import { borrarAvanceDiagnostico, guardarAvanceDiagnostico } from "@/lib/diagnostico-avance";
import { PREGUNTAS } from "./preguntas";

// Guarda el diagnóstico como lead (origen «diagnostico» o «diagnostico:<recurso>»)
// y lleva a la página de resultado. Las respuestas van en el mensaje del lead,
// una por línea, para verlas en /app/leads.
export async function enviarDiagnostico(formData: FormData) {
  const volver = (error: string) => redirect(`/tu-diagnostico?error=${error}#datos`);

  if (String(formData.get("hp") ?? "").trim() !== "") volver("campos");

  const nombre = String(formData.get("nombre") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const prefijo = String(formData.get("prefijo") ?? "").trim();
  const numero = String(formData.get("telefono") ?? "").trim();
  const telefono = !numero || numero.startsWith("+") || !prefijo ? numero : `${prefijo} ${numero}`;
  const acepta = formData.get("acepta") === "on";
  const recurso = String(formData.get("recurso") ?? "").replace(/[^a-z0-9-]/gi, "").slice(0, 40);

  if (!nombre || !email || !numero || !acepta) volver("campos");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) volver("email");
  if (numero.replace(/\D/g, "").length < 6) volver("telefono");

  const respuestas = PREGUNTAS.map((p) => {
    let r = String(formData.get(p.id) ?? "").trim().slice(0, 200);
    const libre = String(formData.get(`${p.id}_libre`) ?? "").trim().slice(0, 200);
    if (libre) r = `${r}: ${libre}`;
    return `${p.texto} ${r || "(sin contestar)"}`;
  });

  // Lo primero, el WhatsApp: que le llegue antes de que termine de cargar el resultado.
  const whatsapp = enviarWhatsAppDiagnostico(nombre, telefono);

  try {
    await crearLead({
      nombre,
      email,
      telefono,
      mensaje: `Diagnóstico.\n${respuestas.join("\n")}\nAcepta que le contacten por teléfono, WhatsApp o email: sí.`,
      origen: recurso ? `diagnostico:${recurso}` : "diagnostico",
    });
  } catch (err) {
    console.error("[diagnostico] no se pudo guardar el lead", err);
  }

  // Ya lo ha terminado: fuera la fila de «a medias».
  try {
    await borrarAvanceDiagnostico([email, (await leerQuien())?.email ?? ""]);
  } catch (err) {
    console.error("[diagnostico] no se pudo borrar el avance", err);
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
          acepta: "sí",
          recurso: `Diagnóstico · ${respuestas.join(" | ")}`,
          slug: recurso ? `diagnostico:${recurso}` : "diagnostico",
          marca: "hector",
        }),
        signal: AbortSignal.timeout(5000),
      });
    } catch (err) {
      console.error("[diagnostico] no se pudo enviar a Google Sheets", err);
    }
  }

  await whatsapp;

  // Para rellenar la agenda en la página de resultado con su nombre y su correo.
  (await cookies()).set("diag", JSON.stringify({ nombre, email }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/tu-diagnostico",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/tu-diagnostico/resultado");
}

type Quien = { nombre: string; email: string; telefono: string };

// La cookie «quien» la pone el formulario del recurso (src/app/recurso/[slug]/actions.ts).
async function leerQuien(): Promise<Quien | null> {
  try {
    const q = JSON.parse((await cookies()).get("quien")?.value ?? "null");
    if (q && typeof q.email === "string" && q.email.includes("@")) {
      return { nombre: String(q.nombre ?? ""), email: q.email, telefono: String(q.telefono ?? "") };
    }
  } catch {
    // cookie rota: como si no hubiera
  }
  return null;
}

// Se llama al abrir el diagnóstico y en cada pregunta. Solo apunta a quien ya
// pidió un recurso (dio sus datos y aceptó): a los demás no se les conoce hasta
// que envían el formulario final.
export async function avanceDiagnostico(paso: number, resp: Record<string, string>, libre: Record<string, string>, recurso?: string) {
  const quien = await leerQuien();
  if (!quien) return;
  const total = PREGUNTAS.length;
  const n = Math.max(0, Math.min(Number(paso) || 0, total));
  const donde =
    n === 0 && !Object.keys(resp ?? {}).length
      ? "Ha abierto el diagnóstico y no ha contestado ninguna pregunta."
      : n >= total
        ? `Ha contestado las ${total} preguntas y se ha quedado en el último paso, el de sus datos.`
        : `Se ha quedado en la pregunta ${n + 1} de ${total}.`;
  const contestadas = PREGUNTAS.filter((p) => resp?.[p.id]).map((p) => {
    let r = String(resp[p.id]).slice(0, 200);
    const l = String(libre?.[p.id] ?? "").trim().slice(0, 200);
    if (l) r = `${r}: ${l}`;
    return `${p.texto} ${r}`;
  });
  try {
    await guardarAvanceDiagnostico({
      ...quien,
      recurso: String(recurso ?? "").replace(/[^a-z0-9-]/gi, "").slice(0, 40) || undefined,
      resumen: `Diagnóstico a medias. ${donde}\n${contestadas.join("\n")}`.trim(),
    });
  } catch (err) {
    console.error("[diagnostico] no se pudo guardar el avance", err);
  }
}
