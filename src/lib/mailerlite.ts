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
// Los grupos que disparan la bienvenida (A y B). «Recursos Héctor» solo no envía nada, así que
// si el panel los pierde se usan estos (7-dic-2026: la web dejó a la gente sin correo por eso).
const GRUPO_A_POR_DEFECTO = "205836427053761545"; // «Bienvenida A»
const GRUPO_B_POR_DEFECTO = "205836440584586945"; // «Bienvenida B»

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
    A: (await leerAjuste("mailerlite_group_a")) || GRUPO_A_POR_DEFECTO,
    B: (await leerAjuste("mailerlite_group_b")) || GRUPO_B_POR_DEFECTO,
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

type Existente = { status: string; grupos: string[] } | null;

/** Si el contacto ya está en MailerLite: su estado y sus grupos. */
async function buscar(clave: string, email: string): Promise<Existente> {
  const res = await fetch(`${API}/subscribers/${encodeURIComponent(email)}`, {
    headers: { Authorization: `Bearer ${clave}`, Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
  const d = (await res.json()).data ?? {};
  return { status: String(d.status ?? ""), grupos: ((d.groups ?? []) as { id: string }[]).map((g) => String(g.id)) };
}

/**
 * Da de alta o actualiza sin repetir bienvenidas: a quien se dio de baja o rebotó no se le toca,
 * y a quien ya está en A o en B solo se le actualizan los campos (recurso y enlace).
 * Devuelve false si no se ha tocado.
 */
async function altaSegura(clave: string, grupos: string[], a: Alta, c: Awaited<ReturnType<typeof config>>) {
  const ya = await buscar(clave, a.email);
  if (ya && ya.status && ya.status !== "active") return false;
  const bienvenidas = [c.versiones.A, c.versiones.B].filter(Boolean) as string[];
  const enBienvenida = !!ya && ya.grupos.some((g) => bienvenidas.includes(g));
  await enviar(clave, enBienvenida ? [] : grupos, a);
  return true;
}

async function enviar(clave: string, grupos: string[], a: Alta) {
  const fields: Record<string, string> = { recurso: a.recurso };
  if (a.enlace) fields.enlace = a.enlace;
  if (a.nombre) fields.name = a.nombre;
  if (a.telefono) fields.phone = a.telefono;
  const mandar = (f: Record<string, string>) =>
    fetch(`${API}/subscribers`, {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email: a.email, fields: f, groups: grupos }),
      signal: AbortSignal.timeout(8000),
    });
  let res = await mandar(fields);
  // Si MailerLite rechaza los datos (422), se reintenta sin el teléfono, que es el campo con formato.
  if (res.status === 422 && fields.phone) {
    const primero = (await res.text()).slice(0, 200);
    const resto = { ...fields };
    delete resto.phone;
    res = await mandar(resto);
    if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)} · antes: ${primero}`);
    return;
  }
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
}

export async function altaMailerLite(a: Alta) {
  try {
    const c = await config();
    if (!c.clave) throw new Error("Falta la clave de MailerLite en /app/ajustes: este contacto no ha pasado.");
    const grupos = await gruposDe(a, c);
    if (!grupos.length) throw new Error("Falta el grupo de MailerLite: este contacto no ha pasado.");
    await altaSegura(c.clave, grupos, a, c);
    // Queda apuntado como pasado, para que no salga como pendiente en /app/ajustes.
    const email = a.email.trim().toLowerCase();
    const pasados = await yaPasados(a.marca);
    if (!pasados.has(email)) {
      pasados.add(email);
      await guardarAjuste(`mailerlite_pasados_${a.marca}`, [...pasados].join("\n"));
    }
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

// Todo lo de antes del 3-dic-2026 a las 11:08 entró en MailerLite con la importación «Contactos
// anteriores» (y los de Vértice de septiembre a noviembre se quedan fuera a propósito). Desde esa hora
// solo quedan pendientes los que la web no pudo pasar (del 3 al 7-dic se quedó sin clave).
const IMPORTADOS_HASTA = new Date("2026-12-03T11:08:00+01:00");
// Las pruebas de la web no se pasan nunca.
const ES_PRUEBA = /prueba|test|@example\.|@ejemplo\.|^a@b\.com$|hectorcavani/i;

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
    if (new Date(f.created_at) < IMPORTADOS_HASTA) continue;
    if (!email || ES_PRUEBA.test(email) || vistos.has(email)) continue;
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

/**
 * Quita de la lista a los que ya están en MailerLite (en cualquier estado) y los apunta como pasados.
 * Hasta el 27-dic-2026 las altas que salían bien desde la web no se apuntaban, y el panel enseñaba
 * como pendientes a 80 personas que ya recibían la bienvenida. Va de 5 en 5 (límite: 120 por minuto).
 */
async function quitarLosQueYaEstan(lista: Alta[], pasados: Record<Marca, Set<string>>): Promise<Alta[]> {
  const c = await config();
  if (!c.clave || !lista.length) return lista;
  const quedan: Alta[] = [];
  const nuevos: Record<Marca, boolean> = { hector: false, vertice: false };
  for (let i = 0; i < lista.length; i += 5) {
    const tanda = lista.slice(i, i + 5);
    const vistos = await Promise.all(tanda.map((a) => buscar(c.clave!, a.email).catch(() => undefined)));
    tanda.forEach((a, j) => {
      if (vistos[j]) {
        pasados[a.marca].add(a.email);
        nuevos[a.marca] = true;
      } else quedan.push(a); // no está, o MailerLite no ha contestado: sigue pendiente
    });
  }
  for (const m of ["hector", "vertice"] as Marca[]) {
    if (nuevos[m]) await guardarAjuste(`mailerlite_pasados_${m}`, [...pasados[m]].join("\n"));
  }
  return quedan;
}

/** Pendientes de pasar a MailerLite, por marca, y quiénes son (para verlo antes de pasarlos). */
export async function contarAnteriores() {
  const lista = await anterioresQueAceptaron();
  const [h, v] = await Promise.all([yaPasados("hector"), yaPasados("vertice")]);
  const sinApuntar = lista.filter((a) => !(a.marca === "hector" ? h : v).has(a.email));
  const quedan = await quitarLosQueYaEstan(sinApuntar, { hector: h, vertice: v });
  return {
    hector: quedan.filter((a) => a.marca === "hector").length,
    vertice: quedan.filter((a) => a.marca === "vertice").length,
    quienes: quedan.map((a) => `${a.nombre ?? "(sin nombre)"} · ${a.email} · ${a.recurso}`),
  };
}

/** Pasa a MailerLite una tanda de contactos anteriores de una marca (límite de MailerLite: 120 por minuto). */
export async function pasarAnteriores(marca: Marca) {
  const c = await config();
  const { clave } = c;
  if (!clave || !c.grupos[marcaEfectiva(marca, c)]) return { enviados: 0, fallos: 0, quedan: 0, error: "Falta la clave o el grupo.", detalle: null };
  const pasados = await yaPasados(marca);
  const pendientes = (await anterioresQueAceptaron()).filter((a) => a.marca === marca && !pasados.has(a.email));
  const tanda = pendientes.slice(0, POR_TANDA);
  let enviados = 0;
  let hechos = 0;
  let primerError = "";
  let fallos = 0;
  for (const a of tanda) {
    try {
      if (await altaSegura(clave, await gruposDe(a, c), a, c)) enviados++;
      pasados.add(a.email);
      hechos++;
    } catch (err) {
      fallos++;
      console.error("[mailerlite] fallo al pasar", a.email, err);
      if (!primerError) primerError = `${a.email}: ${err instanceof Error ? err.message : String(err)}`;
    }
    await new Promise((r) => setTimeout(r, 550));
  }
  await guardarAjuste(`mailerlite_pasados_${marca}`, [...pasados].join("\n"));
  // El error se queda a la vista en /app/ajustes (antes solo iba al log del servidor).
  if (primerError) await apuntarFallo("pasar a MailerLite", new Error(primerError));
  return { enviados, fallos, quedan: pendientes.length - hechos, error: null, detalle: primerError || null };
}
