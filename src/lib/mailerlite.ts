// Alta en MailerLite de quien pide un recurso, para que arranque la bienvenida.
//
// Variables en el servidor (si falta la clave, no hace nada):
//   MAILERLITE_API_KEY        clave de API de MailerLite (Integraciones → API)
//   MAILERLITE_GROUP_HECTOR   id del grupo «Recursos Héctor» (programa y mentoría)
//   MAILERLITE_GROUP_VERTICE  id del grupo «Recursos Vértice» (opcional)
//
// En MailerLite hay que crear antes el campo personalizado «recurso» (texto):
// el correo 1 de la bienvenida lo usa para nombrar el recurso que pidió.
// La llamada es un alta o actualización: si ya existe, se le suma el grupo.

type Alta = {
  email: string;
  nombre?: string;
  telefono?: string;
  recurso: string; // título del recurso
  slug: string;
  marca: "hector" | "vertice";
};

export async function altaMailerLite({ email, nombre, telefono, recurso, slug, marca }: Alta) {
  const clave = process.env.MAILERLITE_API_KEY;
  if (!clave) return;

  const grupo = marca === "hector" ? process.env.MAILERLITE_GROUP_HECTOR : process.env.MAILERLITE_GROUP_VERTICE;
  const fields: Record<string, string> = { recurso };
  if (nombre) fields.name = nombre;
  if (telefono) fields.phone = telefono;

  try {
    const res = await fetch("https://connect.mailerlite.com/api/subscribers", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${clave}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, fields, ...(grupo ? { groups: [grupo] } : {}) }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("[mailerlite] alta rechazada", res.status, (await res.text()).slice(0, 300));
  } catch (err) {
    // Si MailerLite falla, el lead sigue guardado en la BD y en la hoja.
    console.error("[mailerlite] no se pudo dar de alta", slug, err);
  }
}
