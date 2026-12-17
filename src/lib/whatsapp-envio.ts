// Solo SERVIDOR. Manda el primer WhatsApp del diagnóstico por la API oficial de
// WhatsApp (Meta, Cloud API) en el mismo momento en que el director envía el
// formulario. Si faltan las claves no hace nada y queda el botón del panel de leads.
//
// Claves (en las variables del servidor o en la tabla de ajustes):
//   WHATSAPP_TOKEN        token permanente del usuario de sistema de Meta
//   WHATSAPP_PHONE_ID     id del número que envía (no el número en sí)
//   WHATSAPP_PLANTILLA    nombre de la plantilla aprobada (por defecto «diagnostico_recibido»)
//   WHATSAPP_IDIOMA       código de idioma de la plantilla (por defecto «es»)
//
// La plantilla lleva una sola variable, {{1}} = nombre de pila. Texto propuesto:
// «Muy buenas {{1}}, soy Héctor García. Te escribo porque acabo de recibir tu
// formulario para el diagnóstico de cómo quitarte horas de oficina con Claude.
// Mientras lo preparo me gustaría conocer un poco mejor tu hotel. ¿Cuál llevas y
// en qué ciudad está?»

import { leerAjuste } from "./ajustes";

async function clave(nombre: string): Promise<string | null> {
  return process.env[nombre] || (await leerAjuste(nombre.toLowerCase()));
}

function soloDigitos(telefono: string): string {
  let d = telefono.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (d.length === 9) d = `34${d}`;
  return d;
}

export async function enviarWhatsAppDiagnostico(nombre: string, telefono: string): Promise<boolean> {
  const token = await clave("WHATSAPP_TOKEN");
  const phoneId = await clave("WHATSAPP_PHONE_ID");
  if (!token || !phoneId) return false;

  const plantilla = (await clave("WHATSAPP_PLANTILLA")) || "diagnostico_recibido";
  const idioma = (await clave("WHATSAPP_IDIOMA")) || "es";
  const pila = nombre.trim().split(/\s+/)[0] || "";

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: soloDigitos(telefono),
        type: "template",
        template: {
          name: plantilla,
          language: { code: idioma },
          components: [{ type: "body", parameters: [{ type: "text", text: pila }] }],
        },
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) {
      console.error("[whatsapp] la API respondió", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[whatsapp] no se pudo enviar", err);
    return false;
  }
}
