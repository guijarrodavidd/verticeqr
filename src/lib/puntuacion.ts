// Solo SERVIDOR. Puntuación de los contactos de los recursos de Héctor (sistema de Abreu)
// y versión de la bienvenida que recibe cada uno (test A/B).
//
//   abrir un correo 2 · clic 6 · contestar 8 (botón del panel) · cada recurso pedido de más 10
//   «Para llamar hoy»: los 20 con más puntos que tengan al menos un clic o una respuesta.
//
// Aperturas y clics salen de MailerLite (opens_count / clicks_count de TODOS los suscriptores de la
// cuenta, campañas incluidas), sincronizados como mucho cada 10 minutos al abrir el panel.
// 15-dic-2026: entran también los contactos de antes del 3-dic (reactivación), con versión «-».

import { getPool } from "./db";
import { leerAjuste, guardarAjuste } from "./ajustes";

/**
 * «Para llamar hoy», como Abreu: ordenar por puntos y llamar a los de arriba. Sin listón fijo
 * (los 30 puntos eran nuestros): los 20 primeros que tengan al menos un clic o una respuesta,
 * porque las aperturas solas pueden ser automáticas (el correo de Apple las abre al cargar).
 */
export const MAX_PARA_LLAMAR = 20;
export function cuentaParaLlamar(p: { clics: number; respuestas: number }) {
  return p.clics > 0 || p.respuestas > 0;
}
export type Version = "A" | "B";
/** «-»: contacto de antes del test (reactivación), sin versión de bienvenida. */
export type VersionPuntos = Version | "-";

let ensured = false;

async function ensureTabla() {
  if (ensured) return;
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS puntos_correo (
      email VARCHAR(150) PRIMARY KEY,
      version CHAR(1) NOT NULL,
      aperturas INT NOT NULL DEFAULT 0,
      clics INT NOT NULL DEFAULT 0,
      respuestas INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);
  ensured = true;
}

/**
 * La versión de un contacto: la que ya tenía o, si es nuevo, la A.
 * 15-dic-2026: la B («Directa a la llamada») daba peores números y se apaga. Los nuevos
 * entran todos en la A; quien ya estaba en la B termina su flujo.
 */
export async function asignarVersion(email: string): Promise<Version> {
  await ensureTabla();
  const e = email.trim().toLowerCase();
  const [rows] = await getPool().query("SELECT version FROM puntos_correo WHERE email = ?", [e]);
  const fila = (rows as { version: VersionPuntos }[])[0];
  if (fila && fila.version !== "-") return fila.version;
  const version: Version = "A";
  // Un contacto anterior (versión «-») que pide un recurso nuevo pasa a la A como cualquier nuevo.
  await getPool().query(
    "INSERT INTO puntos_correo (email, version) VALUES (?, ?) ON DUPLICATE KEY UPDATE version = VALUES(version)",
    [e, version],
  );
  return version;
}

export async function sumarRespuesta(email: string) {
  await ensureTabla();
  await getPool().query("UPDATE puntos_correo SET respuestas = respuestas + 1 WHERE email = ?", [
    email.trim().toLowerCase(),
  ]);
}

type Sub = { email: string; opens_count?: number; clicks_count?: number };

/** Trae aperturas y clics de MailerLite si hace más de 10 minutos de la última vez. */
export async function sincronizarSiToca(clave: string | null) {
  if (!clave) return;
  const ultima = Number((await leerAjuste("puntos_sync_at")) ?? 0);
  if (Date.now() - ultima < 10 * 60 * 1000) return;
  await guardarAjuste("puntos_sync_at", String(Date.now()));
  await ensureTabla();
  const limite = Date.now() + 15000;
  let cursor: string | null = null;
  try {
    do {
      const url = new URL("https://connect.mailerlite.com/api/subscribers");
      url.searchParams.set("limit", "500");
      if (cursor) url.searchParams.set("cursor", cursor);
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${clave}`, Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
      const json = (await res.json()) as { data: Sub[]; meta?: { next_cursor?: string | null } };
      for (const s of json.data) {
        // Quien no tenía fila (contactos de antes del 3-dic) entra con versión «-».
        await getPool().query(
          `INSERT INTO puntos_correo (email, version, aperturas, clics) VALUES (?, '-', ?, ?)
           ON DUPLICATE KEY UPDATE aperturas = VALUES(aperturas), clics = VALUES(clics)`,
          [s.email.toLowerCase(), s.opens_count ?? 0, s.clicks_count ?? 0],
        );
      }
      cursor = json.meta?.next_cursor ?? null;
    } while (cursor && Date.now() < limite);
  } catch (err) {
    console.error("[puntuacion] no se pudo sincronizar con MailerLite", err);
  }
}

export type Puntos = { version: VersionPuntos; aperturas: number; clics: number; respuestas: number; recursos: number; total: number };

/** Puntos de cada contacto, por email en minúsculas. */
export async function puntosPorEmail(): Promise<Record<string, Puntos>> {
  await ensureTabla();
  const [filas] = await getPool().query("SELECT email, version, aperturas, clics, respuestas FROM puntos_correo");
  const [recursos] = await getPool().query(
    "SELECT LOWER(email) AS email, COUNT(DISTINCT origen) AS n FROM leads WHERE origen LIKE 'recurso:%' GROUP BY LOWER(email)",
  );
  const n = new Map((recursos as { email: string; n: number }[]).map((r) => [r.email, Number(r.n)]));
  const out: Record<string, Puntos> = {};
  for (const f of filas as { email: string; version: VersionPuntos; aperturas: number; clics: number; respuestas: number }[]) {
    const pedidos = n.get(f.email) ?? 1;
    const total = 2 * f.aperturas + 6 * f.clics + 8 * f.respuestas + 10 * Math.max(0, pedidos - 1);
    out[f.email] = { version: f.version, aperturas: f.aperturas, clics: f.clics, respuestas: f.respuestas, recursos: pedidos, total };
  }
  return out;
}
