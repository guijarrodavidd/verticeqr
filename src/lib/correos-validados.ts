// Solo SERVIDOR. Qué correos de la lista general pasan al nurturing (sistema de Abreu).
//
// Regla del 16-dic-2026: un correo enviado a la general entra en el nurturing si pasa del 40 %
// de aperturas Y del 2 % de clics, medido 3 días después del envío. Cuando haya 8-10 validados
// se sube el listón (Abreu ya va por el 45 % y el 2,5 %): basta con cambiar LISTON.
//
// Los números salen de la API de MailerLite al abrir la pestaña /app/correos (sin procesos
// programados). Pasar el correo al flujo «Nurturing» se hace a mano en MailerLite; aquí solo
// se apunta que ya está dentro (ajuste «correos_en_nurturing»).

import { config } from "./mailerlite";
import { leerAjuste, guardarAjuste } from "./ajustes";

const API = "https://connect.mailerlite.com/api";

export const LISTON = { aperturas: 40, clics: 2 };
export const DIAS_DE_MEDICION = 3;
/** Con menos envíos que esto, un solo clic mueve demasiado el porcentaje. */
export const ENVIOS_MINIMOS = 30;

export type Estado = "sin-envios" | "midiendo" | "validado" | "casi" | "descartado";

export type Correo = {
  id: string;
  origen: "campaña" | "flujo";
  nombre: string;
  asunto: string;
  enviadoEl: string | null;
  enviados: number;
  aperturas: number; // únicas
  clics: number; // únicos
  pctAperturas: number;
  pctClics: number;
  estado: Estado;
  enNurturing: boolean;
};

type Stats = {
  sent?: number;
  unique_opens_count?: number;
  opens_count?: number;
  unique_clicks_count?: number;
  clicks_count?: number;
  open_rate?: { float?: number };
  click_rate?: { float?: number };
};

function pct(n: number, total: number, rate?: { float?: number }) {
  if (total > 0) return Math.round((n / total) * 1000) / 10;
  const f = rate?.float ?? 0;
  return Math.round((f <= 1 ? f * 100 : f) * 10) / 10;
}

export function estadoDe(c: { enviadoEl: string | null; enviados: number; pctAperturas: number; pctClics: number }, origen: Correo["origen"]): Estado {
  if (c.enviados === 0) return "sin-envios";
  if (origen === "campaña" && c.enviadoEl) {
    const dias = (Date.now() - new Date(c.enviadoEl).getTime()) / 86400000;
    if (dias < DIAS_DE_MEDICION) return "midiendo";
  }
  const abre = c.pctAperturas >= LISTON.aperturas;
  const clica = c.pctClics >= LISTON.clics;
  if (abre && clica) return "validado";
  if (abre || clica) return "casi";
  return "descartado";
}

function aCorreo(id: string, origen: Correo["origen"], nombre: string, asunto: string, enviadoEl: string | null, s: Stats, enNurturing: Set<string>): Correo {
  const enviados = Number(s.sent ?? 0);
  const aperturas = Number(s.unique_opens_count ?? s.opens_count ?? 0);
  const clics = Number(s.unique_clicks_count ?? s.clicks_count ?? 0);
  const base = {
    enviadoEl,
    enviados,
    pctAperturas: pct(aperturas, enviados, s.open_rate),
    pctClics: pct(clics, enviados, s.click_rate),
  };
  return { id, origen, nombre, asunto, aperturas, clics, ...base, estado: estadoDe(base, origen), enNurturing: enNurturing.has(id) };
}

async function pedir(clave: string, ruta: string) {
  const res = await fetch(`${API}${ruta}`, {
    headers: { Authorization: `Bearer ${clave}`, Accept: "application/json" },
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`MailerLite ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

export async function idsEnNurturing(): Promise<Set<string>> {
  try {
    return new Set(JSON.parse((await leerAjuste("correos_en_nurturing")) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
}

export async function marcarEnNurturing(id: string, dentro: boolean) {
  const ids = await idsEnNurturing();
  if (dentro) ids.add(id);
  else ids.delete(id);
  await guardarAjuste("correos_en_nurturing", JSON.stringify([...ids]));
}

type Campana = {
  id: string;
  name: string;
  finished_at?: string | null;
  scheduled_for?: string | null;
  stats?: Stats;
  emails?: { subject?: string; stats?: Stats }[];
};

/** Las campañas enviadas (la lista general), de la más reciente a la más antigua. */
async function campanas(clave: string, enNurturing: Set<string>): Promise<Correo[]> {
  const out: Correo[] = [];
  for (let page = 1; page <= 5; page++) {
    const json = (await pedir(clave, `/campaigns?filter[status]=sent&limit=100&page=${page}`)) as {
      data: Campana[];
      meta?: { last_page?: number };
    };
    for (const c of json.data) {
      const email = c.emails?.[0];
      const stats = c.stats ?? email?.stats ?? {};
      out.push(aCorreo(`c:${c.id}`, "campaña", c.name, email?.subject ?? "", c.finished_at ?? c.scheduled_for ?? null, stats, enNurturing));
    }
    if (!json.meta?.last_page || page >= json.meta.last_page) break;
  }
  return out.sort((a, b) => (b.enviadoEl ?? "").localeCompare(a.enviadoEl ?? ""));
}

type Paso = { id?: string; type?: string; name?: string; subject?: string; stats?: Stats; email?: { subject?: string; stats?: Stats } };

/** Los correos de las automatizaciones (bienvenida, reactivación y, cuando exista, el nurturing). */
async function flujos(clave: string, enNurturing: Set<string>): Promise<{ flujo: string; activo: boolean; correos: Correo[] }[]> {
  const lista = (await pedir(clave, `/automations?limit=50`)) as { data: { id: string; name: string; enabled?: boolean }[] };
  const out: { flujo: string; activo: boolean; correos: Correo[] }[] = [];
  for (const a of lista.data) {
    const det = (await pedir(clave, `/automations/${a.id}`)) as { data: { steps?: Paso[] } };
    const correos: Correo[] = [];
    let n = 0;
    for (const p of det.data.steps ?? []) {
      if (p.type !== "email") continue;
      n++;
      const stats = p.stats ?? p.email?.stats;
      if (!stats) continue;
      correos.push(aCorreo(`a:${a.id}:${p.id ?? n}`, "flujo", p.name || `Correo ${n}`, p.subject ?? p.email?.subject ?? "", null, stats, enNurturing));
    }
    const num = (t: string) => Number(t.match(/\d+/)?.[0] ?? 999);
    correos.sort((x, y) => num(x.nombre) - num(y.nombre));
    out.push({ flujo: a.name, activo: Boolean(a.enabled), correos });
  }
  return out;
}

export async function correosConNumeros() {
  const { clave } = await config();
  if (!clave) return { error: "Falta la clave de MailerLite en Ajustes del correo.", campanas: [], flujos: [] };
  const enNurturing = await idsEnNurturing();
  try {
    const c = await campanas(clave, enNurturing);
    let f: Awaited<ReturnType<typeof flujos>> = [];
    let errorFlujos: string | null = null;
    try {
      f = await flujos(clave, enNurturing);
    } catch (err) {
      errorFlujos = err instanceof Error ? err.message : String(err);
    }
    return { error: null, errorFlujos, campanas: c, flujos: f };
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err), campanas: [], flujos: [] };
  }
}
