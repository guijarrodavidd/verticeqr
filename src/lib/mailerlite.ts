// Alta en MailerLite de quien pide un recurso, para que arranque la bienvenida.
//
// La clave y los grupos se leen primero de las variables del servidor y, si no
// están, de los ajustes que Héctor guarda en el panel (/app/ajustes):
//   MAILERLITE_API_KEY        · ajuste mailerlite_api_key
//   MAILERLITE_GROUP_HECTOR   · ajuste mailerlite_group_hector (por defecto «Recursos Héctor»)
//   MAILERLITE_GROUP_VERTICE  · ajuste mailerlite_group_vertice (opcional)
// Sin clave no hace nada. Todos los recursos dan de alta: los de Vértice van a su
// grupo si está puesto y, si no, al de Héctor con su bienvenida (decisión del 4-dic-2026).
//
// En MailerLite existe el campo personalizado «recurso» (texto): el correo 1 de
// la bienvenida lo usa para nombrar el recurso que pidió. La llamada es un alta
// o actualización: si ya existe, se le suma el grupo.

import { leerAjuste, guardarAjuste } from "./ajustes";
import { getPool } from "./db";
import { getRecurso, esDeHector } from "./recursos";
import { asignarVersion } from "./puntuacion";

const API = "https://connect.mailerlite.com/api";
const GRUPO_HECTOR_POR_DEFECTO = "205829822247601186"; // «Recursos Héctor»

type Marca = "hector" | "vertice";

/** El destino del recurso como dirección completa (los de la web vienen como /ruta). */
export function enlaceRecurso(destino: string) {
  return destino.startsWith("/") ? `https://verticeqr.com${destino}` : destino;
}

type Alta = {
  email: string;
  nombre?: string;
  telefono?: string;
  recurso: string; // título del recurso
  slug: string;
  enlace?: string; // dirección completa del recurso, para el correo 1
  marca: Marca;
};

export async function config() {
  const clave = process.env.MAILERLITE_API_KEY || (await leerAjuste("mailerlite_api_key"));
  const grupoHector =
    process.env.MAILERLITE_GROUP_HECTOR || (await leerAjuste("mailerlite_group_hector")) || GRUPO_HECTOR_POR_DEFECTO;
  const grupoVertice = process.env.MAILERLITE_GROUP_VERTICE || (await leerAjuste("mailerlite_group_vertice"));
  // Test de la bienvenida: cada contacto de Héctor entra además en «Bienvenida A» o «Bienvenida B».
  const versiones = {
    A: await leerAjuste("mailerlite_group_a"),
    B: await leerAjuste("mailerlite_group_b"),
  };
  return {
    versiones,
    clave,
    origenClave: process.env.MAILERLITE_API_KEY ? "servidor" : clave ? "panel" : null,
    grupos: { hector: grupoHector, vertice: grupoVertice } as Record<Marca, string | null>,
  };
}

/** La marca con la que entra: un recurso de Vértice sin grupo propio entra como los de Héctor. */
function marcaEfectiva(marca: Marca, c: Awaited<ReturnType<typeof config>>): Marca {
  return marca === "vertice" && !c.grupos.vertice ? "hector" : marca;
}

/** Los grupos de un contacto: el de su marca y, si es de Héctor, el de su versión de la bienvenida. */
async function gruposDe(a: Alta, c: Awaited<ReturnType<typeof config>>): Promise<string[]> {
  const marca = marcaEfectiva(a.marca, c);
  const grupo = c.grupos[marca];
  if (!grupo) return [];
  if (marca !== "hector") return [grupo];
  const v = await asignarVersion(a.email);
  const grupoVersion = c.versiones[v];
  return grupoVersion ? [grupo, grupoVersion] : [grupo];
}

async function enviar(clave: string, grupos: string[], a: Alta) {
  const fields: Record<string, string> = { recurso: a.recurso };
  if (a.enlace) fields.enlace = a.enlace;
  if (a.nombre) fields.name = a.nombre;
  if (a.telefono) fields.phone = a.telefono;
  const res = await fetch(`${API}/subscribers`, {
    method: "POST",
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email: a.email, fields, groups: grupos }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
}

export async function altaMailerLite(a: Alta) {
  try {
    const c = await config();
    if (!c.clave) return;
    const grupos = await gruposDe(a, c);
    if (!grupos.length) return;
    await enviar(c.clave, grupos, a);
  } catch (err) {
    // Si MailerLite falla, el lead sigue guardado en la BD y en la hoja, y el fallo se ve en /app/ajustes.
    console.error("[mailerlite] no se pudo dar de alta", a.slug, err);
    await apuntarFallo(a.email, err);
  }
}

/** Guarda el último fallo de alta para enseñarlo en /app/ajustes. */
async function apuntarFallo(email: string, err: unknown) {
  try {
    const texto = err instanceof Error ? err.message : String(err);
    await guardarAjuste("mailerlite_ultimo_fallo", `${new Date().toISOString()} · ${email} · ${texto}`.slice(0, 500));
  } catch {
    // Si tampoco se puede guardar, queda el log del servidor.
  }
}

/** El último fallo de alta, si lo hay (para el panel). */
export async function ultimoFallo() {
  try {
    return await leerAjuste("mailerlite_ultimo_fallo");
  } catch {
    return null;
  }
}

/** Para el panel: si hay clave, de dónde sale y sus últimos 4 caracteres. */
export async function estadoMailerLite() {
  const { clave, origenClave, grupos, versiones } = await config();
  return {
    grupoA: versiones.A,
    grupoB: versiones.B,
    conectado: !!clave,
    origenClave,
    terminaEn: clave ? clave.slice(-4) : null,
    grupoHector: grupos.hector,
    grupoVertice: grupos.vertice,
  };
}

/** Comprueba una clave antes de guardarla: pide el grupo «Recursos Héctor». */
export async function probarClave(clave: string, grupo: string): Promise<string | null> {
  try {
    const res = await fetch(`${API}/groups/${encodeURIComponent(grupo)}`, {
      headers: { Authorization: `Bearer ${clave}`, Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 401) return "MailerLite no acepta esa clave.";
    if (res.status === 404) return "La clave vale, pero ese grupo no existe en tu cuenta.";
    if (!res.ok) return `MailerLite respondió ${res.status}.`;
    return null;
  } catch {
    return "No se pudo conectar con MailerLite.";
  }
}

type FilaLead = { nombre: string; email: string; telefono: string | null; origen: string; created_at: Date | string };

// Los recursos de Vértice dan de alta desde el 4-dic-2026. De antes solo se pasan los que llegaron
// con MailerLite ya conectado (3-dic); los de septiembre a noviembre se quedan fuera para no
// mandarles la bienvenida meses después.
const VERTICE_DESDE = new Date("2026-12-03T00:00:00+01:00");

/** Contactos de recursos guardados antes de conectar MailerLite que aceptaron recibir correos. */
async function anterioresQueAceptaron(): Promise<Alta[]> {
  const [rows] = await getPool().query(
    `SELECT nombre, email, telefono, origen, created_at FROM leads
     WHERE origen LIKE 'recurso:%' AND mensaje LIKE '%Acepta recibir información: sí%'
     ORDER BY created_at`,
  );
  const vistos = new Set<string>();
  const out: Alta[] = [];
  for (const f of rows as FilaLead[]) {
    const email = f.email.trim().toLowerCase();
    const slug = f.origen.slice("recurso:".length);
    const r = getRecurso(slug);
    if (!esDeHector(r) && new Date(f.created_at) < VERTICE_DESDE) continue;
    if (!email || vistos.has(email)) continue;
    vistos.add(email);
    out.push({
      email,
      nombre: f.nombre && f.nombre !== "(sin nombre)" ? f.nombre : undefined,
      telefono: f.telefono ?? undefined,
      recurso: r?.titulo ?? slug,
      slug,
      enlace: r ? enlaceRecurso(r.destino) : undefined,
      marca: esDeHector(r) ? "hector" : "vertice",
    });
  }
  return out;
}

const POR_TANDA = 80; // ~50 s por clic, para no pasarse del tiempo de la petición

async function yaPasados(marca: Marca): Promise<Set<string>> {
  const v = await leerAjuste(`mailerlite_pasados_${marca}`);
  return new Set((v ?? "").split("\n").filter(Boolean));
}

/** Pendientes de pasar a MailerLite, por marca. */
export async function contarAnteriores() {
  const lista = await anterioresQueAceptaron();
  const [h, v] = await Promise.all([yaPasados("hector"), yaPasados("vertice")]);
  return {
    hector: lista.filter((a) => a.marca === "hector" && !h.has(a.email)).length,
    vertice: lista.filter((a) => a.marca === "vertice" && !v.has(a.email)).length,
  };
}

/** Pasa a MailerLite una tanda de contactos anteriores de una marca (límite de MailerLite: 120 por minuto). */
export async function pasarAnteriores(marca: Marca) {
  const c = await config();
  const { clave } = c;
  if (!clave || !c.grupos[marcaEfectiva(marca, c)]) return { enviados: 0, fallos: 0, quedan: 0, error: "Falta la clave o el grupo." };
  const pasados = await yaPasados(marca);
  const pendientes = (await anterioresQueAceptaron()).filter((a) => a.marca === marca && !pasados.has(a.email));
  const tanda = pendientes.slice(0, POR_TANDA);
  let enviados = 0;
  let fallos = 0;
  for (const a of tanda) {
    try {
      await enviar(clave, await gruposDe(a, c), a);
      pasados.add(a.email);
      enviados++;
    } catch (err) {
      fallos++;
      console.error("[mailerlite] fallo al pasar", a.email, err);
    }
    await new Promise((r) => setTimeout(r, 550));
  }
  await guardarAjuste(`mailerlite_pasados_${marca}`, [...pasados].join("\n"));
  return { enviados, fallos, quedan: pendientes.length - enviados, error: null };
}
