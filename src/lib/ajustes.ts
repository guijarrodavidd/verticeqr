// Solo SERVIDOR. Ajustes que se guardan desde el panel (/app/ajustes) en vez de
// en las variables del servidor, para poder cambiarlos sin acceso al hosting.

import { getPool } from "./db";

let ensured = false;

async function ensureAjustesTable() {
  if (ensured) return;
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS ajustes (
      clave VARCHAR(80) PRIMARY KEY,
      valor TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);
  ensured = true;
}

export async function leerAjuste(clave: string): Promise<string | null> {
  try {
    await ensureAjustesTable();
    const [rows] = await getPool().query("SELECT valor FROM ajustes WHERE clave = ?", [clave]);
    const fila = (rows as { valor: string }[])[0];
    return fila?.valor ?? null;
  } catch (err) {
    console.error("[ajustes] no se pudo leer", clave, err);
    return null;
  }
}

export async function guardarAjuste(clave: string, valor: string) {
  await ensureAjustesTable();
  await getPool().query(
    "INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)",
    [clave, valor],
  );
}

export async function borrarAjuste(clave: string) {
  await ensureAjustesTable();
  await getPool().query("DELETE FROM ajustes WHERE clave = ?", [clave]);
}
