// Solo SERVIDOR. Quien abre /tu-diagnostico y no lo termina sale en /app/leads
// como «diagnostico-a-medias», con la pregunta en la que va y lo que lleva
// contestado. Una sola fila por persona: se actualiza en cada paso y se borra
// cuando termina el diagnóstico (entonces queda la fila del diagnóstico completo).

import { getPool } from "./db";
import { ensureLeadsTable } from "./leads";

export const ORIGEN_A_MEDIAS = "diagnostico-a-medias";

export async function guardarAvanceDiagnostico(a: {
  nombre: string;
  email: string;
  telefono: string;
  recurso?: string;
  resumen: string;
}) {
  await ensureLeadsTable();
  const pool = getPool();
  const email = a.email.trim().toLowerCase().slice(0, 150);
  const origen = (a.recurso ? `${ORIGEN_A_MEDIAS}:${a.recurso}` : ORIGEN_A_MEDIAS).slice(0, 80);
  const mensaje = a.resumen.slice(0, 5000);

  const [filas] = await pool.query(
    `SELECT id FROM leads WHERE email = ? AND origen LIKE ? ORDER BY id DESC LIMIT 1`,
    [email, `${ORIGEN_A_MEDIAS}%`],
  );
  const fila = (filas as Array<{ id: number }>)[0];
  if (fila) {
    // Vuelve a salir arriba como reciente (created_at = ahora) con el paso nuevo.
    await pool.query(`UPDATE leads SET mensaje = ?, origen = ?, created_at = CURRENT_TIMESTAMP WHERE id = ?`, [
      mensaje,
      origen,
      fila.id,
    ]);
    return;
  }
  await pool.query(
    `INSERT INTO leads (nombre, email, telefono, mensaje, origen) VALUES (?, ?, ?, ?, ?)`,
    [a.nombre.trim().slice(0, 150) || "(sin nombre)", email, a.telefono.trim().slice(0, 30) || null, mensaje, origen],
  );
}

// Cuando termina el diagnóstico, la fila de «a medias» sobra.
export async function borrarAvanceDiagnostico(emails: string[]) {
  const lista = [...new Set(emails.map((e) => e.trim().toLowerCase()).filter(Boolean))];
  if (!lista.length) return;
  await ensureLeadsTable();
  await getPool().query(`DELETE FROM leads WHERE origen LIKE ? AND email IN (?)`, [`${ORIGEN_A_MEDIAS}%`, lista]);
}
