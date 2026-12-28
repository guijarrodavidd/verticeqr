// Solo SERVIDOR. Cuentas de los recursos que piden correo y contraseña
// (los que llevan `cuenta: true` en src/lib/recursos.ts, desde el 28-dic-2026
// con «La guía del GM con Claude 2027»).
//
// Quien pide uno crea su cuenta en el mismo formulario y se descarga el
// recurso en la página siguiente. Después entra cuando quiera en /mis-recursos
// con su correo y su contraseña y ahí tiene todo lo que ha pedido.
//
// Sin DB_HOST y fuera de producción, guarda en un JSON de la carpeta temporal
// para poder probarlo en local. En producción siempre va a MySQL.

import crypto from "node:crypto";
import os from "node:os";
import path from "node:path";
import { promises as fs } from "node:fs";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { getPool } from "./db";

export type Cuenta = { id: number; nombre: string; email: string };
type Fila = Cuenta & { telefono: string | null; clave_hash: string; fecha_alta: string; ultimo_acceso: string | null };

const COOKIE = "rc_cuenta";
// Si en el servidor no hay CUENTAS_SECRET ni SESSION_SECRET, se saca de la contraseña
// de la base de datos (que nunca está en el repo), para que la firma no dependa
// de un texto escrito en el código.
const SECRETO =
  process.env.CUENTAS_SECRET ||
  process.env.SESSION_SECRET ||
  (process.env.DB_PASSWORD
    ? crypto.createHmac("sha256", process.env.DB_PASSWORD).update("vqr-cuentas-recursos").digest("hex")
    : "vqr-cuentas-recursos-solo-en-local");
const DURACION_S = 60 * 60 * 24 * 365;
export const CLAVE_MINIMA = 8;

const enLocal = !process.env.DB_HOST && process.env.NODE_ENV !== "production";
const limpiarCorreo = (email: string) => email.trim().toLowerCase();
// Para contar intentos: la base trata «é» como «e», así que el contador también.
export const claveIntentos = (email: string) =>
  `c:${limpiarCorreo(email).normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`;
export const LARGOS = { nombre: 150, email: 150, telefono: 30 };

// ---------- Contraseña ----------
// scrypt con sal propia. La elige la persona, así que se respeta tal cual
// (solo se quitan los espacios de los extremos).

const scrypt = promisify(crypto.scrypt) as (clave: string, sal: Buffer, largo: number) => Promise<Buffer>;

async function cifrarClave(clave: string): Promise<string> {
  const sal = crypto.randomBytes(16);
  const h = await scrypt(clave.trim(), sal, 32);
  return `u1$${sal.toString("hex")}$${h.toString("hex")}`;
}

// Hash de relleno: si el correo no existe se calcula igual, para que el tiempo de
// respuesta no diga qué correos tienen cuenta.
const RELLENO = `u1$${"0".repeat(32)}$${"0".repeat(64)}`;

async function claveCorrecta(clave: string, guardada: string | null | undefined): Promise<boolean> {
  const [v, salHex, hHex] = (guardada || RELLENO).split("$");
  if (v !== "u1" || !salHex || !hHex) return false;
  const esperada = Buffer.from(hHex, "hex");
  const h = await scrypt(clave.trim(), Buffer.from(salHex, "hex"), esperada.length);
  return !!guardada && h.length === esperada.length && crypto.timingSafeEqual(h, esperada);
}

// Contraseña provisional que saca Héctor desde /app/cuentas cuando alguien la olvida.
const PALABRAS = ["playa", "luna", "brisa", "llave", "suite", "terraza", "jardin", "faro", "costa", "isla", "palma", "cielo", "bahia", "coral", "olivo", "vela"];
const azar = (n: number) => crypto.randomInt(n);
const nuevaClave = () =>
  `${PALABRAS[azar(PALABRAS.length)]}-${PALABRAS[azar(PALABRAS.length)]}-${String(azar(10000)).padStart(4, "0")}`;

// ---------- Intentos fallidos ----------
// Tras 10 fallos con el mismo correo o desde la misma conexión, 15 minutos de espera.
const VENTANA_MS = 15 * 60 * 1000;
const MAX_FALLOS = 10;
const fallos = new Map<string, { n: number; desde: number }>();

export function bloqueado(claves: string[]): boolean {
  return claves.some((clave) => {
    const f = fallos.get(clave);
    if (!f) return false;
    if (Date.now() - f.desde > VENTANA_MS) {
      fallos.delete(clave);
      return false;
    }
    return f.n >= MAX_FALLOS;
  });
}

export function apuntarFallo(claves: string[]) {
  for (const clave of claves) {
    const f = fallos.get(clave);
    if (!f || Date.now() - f.desde > VENTANA_MS) fallos.set(clave, { n: 1, desde: Date.now() });
    else f.n++;
  }
}

export const olvidarFallos = (claves: string[]) => claves.forEach((c) => fallos.delete(c));

// ---------- Sesión ----------

// La firma lleva un trozo del hash de la contraseña: al poner una nueva, las sesiones abiertas dejan de valer.
const firmar = (id: number, claveHash: string) =>
  crypto.createHmac("sha256", SECRETO).update(`cuenta:${id}:${claveHash.slice(-16)}`).digest("hex");

export async function abrirSesionCuenta(id: number) {
  const f = await filaPorId(id);
  if (!f) return;
  (await cookies()).set(COOKIE, `${id}.${firmar(id, f.clave_hash)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_S,
  });
}

export async function cerrarSesionCuenta() {
  (await cookies()).delete({ name: COOKIE, path: "/" });
}

export async function cuentaActual(): Promise<Cuenta | null> {
  const valor = (await cookies()).get(COOKIE)?.value;
  if (!valor) return null;
  const [idTxt, firma] = valor.split(".");
  const id = Number(idTxt);
  if (!Number.isInteger(id) || id <= 0 || !firma) return null;
  const f = await filaPorId(id);
  if (!f) return null;
  const esperada = firmar(id, f.clave_hash);
  if (firma.length !== esperada.length || !crypto.timingSafeEqual(Buffer.from(firma), Buffer.from(esperada))) return null;
  return { id: f.id, nombre: f.nombre, email: f.email };
}

// ---------- Permiso de descarga ----------
// La cookie rec_<slug> que pone el formulario va firmada: escrita a mano no vale.

export function firmaRecurso(slug: string): string {
  const ts = Date.now().toString(36);
  return `${ts}.${crypto.createHmac("sha256", SECRETO).update(`rec:${slug}:${ts}`).digest("hex")}`;
}

export function recursoPedido(slug: string, valor: string | undefined): boolean {
  if (!valor) return false;
  const [ts, firma] = valor.split(".");
  if (!ts || !firma) return false;
  const esperada = crypto.createHmac("sha256", SECRETO).update(`rec:${slug}:${ts}`).digest("hex");
  return firma.length === esperada.length && crypto.timingSafeEqual(Buffer.from(firma), Buffer.from(esperada));
}

// ---------- Almacén de prueba (solo en local) ----------

type Local = { cuentas: Fila[]; items: { cuenta_id: number; slug: string; fecha: string }[] };
const FICHERO = path.join(os.tmpdir(), "cuentas-recursos-dev.json");

async function leerLocal(): Promise<Local> {
  try {
    return JSON.parse(await fs.readFile(FICHERO, "utf8"));
  } catch {
    return { cuentas: [], items: [] };
  }
}
const guardarLocal = (d: Local) => fs.writeFile(FICHERO, JSON.stringify(d, null, 2));

// ---------- MySQL ----------

let tablas = false;
async function asegurarTablas() {
  if (tablas) return;
  const pool = getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS recurso_cuentas (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(150) NOT NULL,
      email VARCHAR(150) NOT NULL,
      telefono VARCHAR(30),
      clave_hash VARCHAR(200) NOT NULL,
      ultimo_acceso TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_recurso_cuentas_email (email)
    ) ENGINE=InnoDB
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS recurso_cuenta_items (
      cuenta_id INT NOT NULL,
      slug VARCHAR(80) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (cuenta_id, slug)
    ) ENGINE=InnoDB
  `);
  tablas = true;
}

const COLUMNAS = `id, nombre, email, telefono, clave_hash, DATE_FORMAT(created_at, '%Y-%m-%d %H:%i') AS fecha_alta,
  DATE_FORMAT(ultimo_acceso, '%Y-%m-%d %H:%i') AS ultimo_acceso`;

async function filaPorId(id: number): Promise<Fila | null> {
  if (enLocal) return (await leerLocal()).cuentas.find((c) => c.id === id) ?? null;
  await asegurarTablas();
  const [rows] = await getPool().query(`SELECT ${COLUMNAS} FROM recurso_cuentas WHERE id = ?`, [id]);
  return ((rows as Fila[])[0] as Fila | undefined) ?? null;
}

async function filaPorCorreo(email: string): Promise<Fila | null> {
  const e = limpiarCorreo(email);
  if (enLocal) return (await leerLocal()).cuentas.find((c) => c.email === e) ?? null;
  await asegurarTablas();
  const [rows] = await getPool().query(`SELECT ${COLUMNAS} FROM recurso_cuentas WHERE email = ?`, [e]);
  return ((rows as Fila[])[0] as Fila | undefined) ?? null;
}

async function apuntarAcceso(id: number) {
  if (enLocal) {
    const d = await leerLocal();
    const f = d.cuentas.find((c) => c.id === id);
    if (f) f.ultimo_acceso = new Date().toISOString().slice(0, 16).replace("T", " ");
    await guardarLocal(d);
    return;
  }
  await getPool().query(`UPDATE recurso_cuentas SET ultimo_acceso = NOW() WHERE id = ?`, [id]);
}

// ---------- Lo que usan las páginas ----------

/**
 * Formulario del recurso: crea la cuenta o, si el correo ya la tiene, entra
 * con su contraseña. Devuelve null si el correo ya tiene cuenta y la
 * contraseña no coincide.
 */
export async function crearOEntrar(a: {
  nombre: string;
  email: string;
  telefono: string;
  clave: string;
}): Promise<{ id: number; nueva: boolean } | null> {
  const email = limpiarCorreo(a.email);
  const existente = await filaPorCorreo(email);
  if (existente) {
    if (!(await claveCorrecta(a.clave, existente.clave_hash))) return null;
    await apuntarAcceso(existente.id);
    return { id: existente.id, nueva: false };
  }
  const clave_hash = await cifrarClave(a.clave);
  if (enLocal) {
    const d = await leerLocal();
    const id = Math.max(0, ...d.cuentas.map((c) => c.id)) + 1;
    const ahora = new Date().toISOString().slice(0, 16).replace("T", " ");
    d.cuentas.push({ id, nombre: a.nombre, email, telefono: a.telefono, clave_hash, fecha_alta: ahora, ultimo_acceso: ahora });
    await guardarLocal(d);
    return { id, nueva: true };
  }
  await asegurarTablas();
  try {
    const [res] = await getPool().query(
      `INSERT INTO recurso_cuentas (nombre, email, telefono, clave_hash, ultimo_acceso) VALUES (?, ?, ?, ?, NOW())`,
      [a.nombre, email, a.telefono, clave_hash],
    );
    return { id: (res as { insertId: number }).insertId, nueva: true };
  } catch (err) {
    // Dos envíos a la vez con el mismo correo: el segundo choca con la clave única.
    if ((err as { code?: string }).code === "ER_DUP_ENTRY") {
      const f = await filaPorCorreo(email);
      if (f && (await claveCorrecta(a.clave, f.clave_hash))) return { id: f.id, nueva: false };
      return null;
    }
    throw err;
  }
}

/** Entrada en /mis-recursos. */
export async function entrarConCorreo(email: string, clave: string): Promise<Cuenta | null> {
  if (!email.trim() || !clave.trim()) return null;
  const f = await filaPorCorreo(email);
  // Se calcula siempre, exista o no el correo (ver RELLENO).
  const bien = await claveCorrecta(clave, f?.clave_hash);
  if (!f || !bien) return null;
  await apuntarAcceso(f.id);
  return { id: f.id, nombre: f.nombre, email: f.email };
}

export async function darRecurso(cuentaId: number, slug: string) {
  if (enLocal) {
    const d = await leerLocal();
    if (!d.items.some((i) => i.cuenta_id === cuentaId && i.slug === slug)) {
      d.items.push({ cuenta_id: cuentaId, slug, fecha: new Date().toISOString() });
      await guardarLocal(d);
    }
    return;
  }
  await asegurarTablas();
  await getPool().query(`INSERT IGNORE INTO recurso_cuenta_items (cuenta_id, slug) VALUES (?, ?)`, [cuentaId, slug]);
}

/** Los recursos que ha pedido, del último al primero. */
export async function recursosDeCuenta(cuentaId: number): Promise<string[]> {
  if (enLocal) {
    return (await leerLocal()).items
      .filter((i) => i.cuenta_id === cuentaId)
      .sort((x, y) => y.fecha.localeCompare(x.fecha))
      .map((i) => i.slug);
  }
  await asegurarTablas();
  const [rows] = await getPool().query(
    `SELECT slug FROM recurso_cuenta_items WHERE cuenta_id = ? ORDER BY created_at DESC`,
    [cuentaId],
  );
  return (rows as { slug: string }[]).map((r) => r.slug);
}

// ---------- Panel de Héctor (/app/cuentas) ----------

export type CuentaPanel = Cuenta & { telefono: string | null; fecha_alta: string; ultimo_acceso: string | null; recursos: string[] };

export async function listarCuentas(): Promise<CuentaPanel[]> {
  if (enLocal) {
    const d = await leerLocal();
    return [...d.cuentas]
      .sort((x, y) => y.id - x.id)
      .map((c) => ({
        id: c.id,
        nombre: c.nombre,
        email: c.email,
        telefono: c.telefono,
        fecha_alta: c.fecha_alta,
        ultimo_acceso: c.ultimo_acceso,
        recursos: d.items.filter((i) => i.cuenta_id === c.id).map((i) => i.slug),
      }));
  }
  await asegurarTablas();
  const [rows] = await getPool().query(
    `SELECT c.id, c.nombre, c.email, c.telefono, DATE_FORMAT(c.created_at, '%Y-%m-%d %H:%i') AS fecha_alta,
       DATE_FORMAT(c.ultimo_acceso, '%Y-%m-%d %H:%i') AS ultimo_acceso,
       GROUP_CONCAT(i.slug ORDER BY i.created_at SEPARATOR ',') AS recursos
     FROM recurso_cuentas c LEFT JOIN recurso_cuenta_items i ON i.cuenta_id = c.id
     GROUP BY c.id ORDER BY c.id DESC LIMIT 500`,
  );
  return (rows as (Omit<CuentaPanel, "recursos"> & { recursos: string | null })[]).map((r) => ({
    ...r,
    recursos: r.recursos ? r.recursos.split(",") : [],
  }));
}

/** Contraseña provisional para quien la ha olvidado. La anterior deja de valer. */
export async function ponerClaveNueva(id: number): Promise<string> {
  const clave = nuevaClave();
  const h = await cifrarClave(clave);
  if (enLocal) {
    const d = await leerLocal();
    const f = d.cuentas.find((c) => c.id === id);
    if (f) f.clave_hash = h;
    await guardarLocal(d);
    return clave;
  }
  await asegurarTablas();
  await getPool().query(`UPDATE recurso_cuentas SET clave_hash = ? WHERE id = ?`, [h, id]);
  return clave;
}
