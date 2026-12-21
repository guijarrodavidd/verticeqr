import { revalidatePath } from "next/cache";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import {
  listarLeads,
  contarLeadsPorEstado,
  actualizarLead,
  borrarLead,
  parseEstadoLead,
  parseEstadoLeadFiltro,
  ESTADOS_LEAD,
  type EstadoLeadFiltro,
  type FiltrosLeads,
} from "@/lib/leads";
import LeadsList from "./LeadsList";
import { config as configMailerLite } from "@/lib/mailerlite";
import { sincronizarSiToca, puntosPorEmail, sumarRespuesta, MAX_PARA_LLAMAR, cuentaParaLlamar, type Puntos } from "@/lib/puntuacion";
import { getRecurso } from "@/lib/recursos";
import { enlaceWhatsApp, mensajeDiagnostico } from "@/lib/whatsapp-diagnostico";

export const dynamic = "force-dynamic";

type SP = { estado?: string; q?: string };

function hrefFiltros(f: { estado: EstadoLeadFiltro; q?: string }) {
  const sp = new URLSearchParams();
  if (f.estado !== "todos") sp.set("estado", f.estado);
  if (f.q) sp.set("q", f.q);
  const qs = sp.toString();
  return qs ? `/app/leads?${qs}` : "/app/leads";
}

const estadoLabel = (e: string) => ESTADOS_LEAD.find((x) => x.value === e)?.label ?? e;

const FILTROS_ESTADO: { value: EstadoLeadFiltro; label: string; color?: string }[] = [
  { value: "todos", label: "Todos" },
  ...ESTADOS_LEAD.map((e) => ({ value: e.value as EstadoLeadFiltro, label: e.label, color: e.color })),
];

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const user = (await getSession())!;
  const sp = await searchParams;
  const filtros: FiltrosLeads = {
    estado: parseEstadoLeadFiltro(sp.estado),
    q: sp.q,
  };
  const [leads, contadores] = await Promise.all([
    listarLeads(filtros),
    contarLeadsPorEstado(),
  ]);

  // Puntuación de Abreu (abrir 2, clic 6, contestar 8, otro recurso 10) y test A/B de la bienvenida.
  let puntos: Record<string, Puntos> = {};
  try {
    const ml = await configMailerLite();
    await sincronizarSiToca(ml.clave);
    puntos = await puntosPorEmail();
  } catch (err) {
    console.error("[leads] sin puntuación", err);
  }
  const todos = await listarLeads({ estado: "todos" });
  const ultimoPorEmail = new Map<string, (typeof todos)[number]>();
  for (const l of todos) {
    const e = l.email.toLowerCase();
    if (!ultimoPorEmail.has(e)) ultimoPorEmail.set(e, l);
  }
  const paraLlamar = [...ultimoPorEmail.entries()]
    .map(([e, l]) => ({ lead: l, p: puntos[e] }))
    .filter((x) => x.p && cuentaParaLlamar(x.p) && x.lead.estado !== "cerrado" && x.lead.estado !== "perdido")
    .sort((a, b) => b.p.total - a.p.total)
    .slice(0, MAX_PARA_LLAMAR);
  // 21-dic-2026 (Héctor): quien pide 2 recursos distintos o más tiene una necesidad clara de eso,
  // así que se le llama. Van en su propia lista, arriba, aunque no haya abierto ni pinchado nada.
  const recursosPorEmail = new Map<string, { lead: (typeof todos)[number]; slugs: string[]; ultimo: string }>();
  for (const l of todos) {
    if (!l.origen.startsWith("recurso:")) continue;
    const e = l.email.toLowerCase();
    const slug = l.origen.slice("recurso:".length);
    const r = recursosPorEmail.get(e);
    if (!r) recursosPorEmail.set(e, { lead: ultimoPorEmail.get(e) ?? l, slugs: [slug], ultimo: String(l.created_at) });
    else {
      if (!r.slugs.includes(slug)) r.slugs.push(slug);
      if (new Date(l.created_at).getTime() > new Date(r.ultimo).getTime()) r.ultimo = String(l.created_at);
    }
  }
  const variosRecursos = [...recursosPorEmail.values()]
    .filter((r) => r.slugs.length >= 2 && r.lead.estado !== "cerrado" && r.lead.estado !== "perdido")
    .sort(
      (a, b) =>
        (a.lead.estado === "nuevo" ? 0 : 1) - (b.lead.estado === "nuevo" ? 0 : 1) ||
        new Date(b.ultimo).getTime() - new Date(a.ultimo).getTime(),
    )
    .slice(0, 30);
  const resumenAB = (["A", "B"] as const).map((v) => {
    const lista = Object.values(puntos).filter((p) => p.version === v);
    return {
      v,
      contactos: lista.length,
      calientes: lista.filter((p) => cuentaParaLlamar(p)).length,
      media: lista.length ? Math.round(lista.reduce((a, p) => a + p.total, 0) / lista.length) : 0,
    };
  });
  // Quien ha hecho el diagnóstico va lo primero: los que aún no tienen respuesta
  // arriba, y dentro de cada grupo el más reciente primero.
  const diagnosticos = todos
    .filter((l) => l.origen.startsWith("diagnostico") && l.estado !== "cerrado" && l.estado !== "perdido")
    .sort((a, b) => {
      const na = a.estado === "nuevo" ? 0 : 1;
      const nb = b.estado === "nuevo" ? 0 : 1;
      return na - nb || new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    })
    .slice(0, 30);
  const respuestasDiagnostico = (mensaje: string | null) =>
    (mensaje ?? "")
      .split("\n")
      .filter((linea) => linea.includes("? "))
      .map((linea) => linea.slice(linea.indexOf("? ") + 2))
      .filter((r) => r && r !== "(sin contestar)");
  const haceCuanto = (d: string) => {
    const min = Math.round((Date.now() - new Date(d).getTime()) / 60000);
    if (min < 60) return `hace ${Math.max(min, 1)} min`;
    if (min < 60 * 24) return `hace ${Math.round(min / 60)} h`;
    return `hace ${Math.round(min / 1440)} días`;
  };

  const puntosTarjeta: Record<string, { total: number; version: string }> = {};
  for (const [e, p] of Object.entries(puntos)) puntosTarjeta[e] = { total: p.total, version: p.version };

  async function contesto(formData: FormData) {
    "use server";
    const email = String(formData.get("email") ?? "");
    if (!email) return;
    await sumarRespuesta(email);
    revalidatePath("/app/leads");
  }

  async function cambiarEstado(formData: FormData) {
    "use server";
    const id = Number(formData.get("id"));
    if (!Number.isInteger(id) || id <= 0) return;
    const estado = parseEstadoLead(formData.get("estado"));
    await actualizarLead(id, { estado });
    revalidatePath("/app/leads");
  }

  async function guardarNotas(formData: FormData) {
    "use server";
    const id = Number(formData.get("id"));
    if (!Number.isInteger(id) || id <= 0) return;
    const notas = String(formData.get("notas") ?? "");
    const estado = parseEstadoLead(formData.get("estado"));
    await actualizarLead(id, { notas, estado });
    revalidatePath("/app/leads");
  }

  async function borrar(formData: FormData) {
    "use server";
    const id = Number(formData.get("id"));
    if (!Number.isInteger(id) || id <= 0) return;
    await borrarLead(id);
    revalidatePath("/app/leads");
  }

  const filtrosActivos = filtros.estado !== "todos" || !!filtros.q;
  const total = Object.values(contadores).reduce((a, b) => a + b, 0);

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ fontSize: "0.78rem", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.5rem" }}>
        Comercial
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "0.5rem" }}>
        <h1 style={{ fontSize: "2rem", margin: 0, letterSpacing: "-0.02em" }}>
          Solicitudes de demo
        </h1>
        <div style={{ fontSize: "0.88rem", color: "#9ca3af" }}>
          {contadores.nuevo} sin atender · {total} totales ·{" "}
          <a href="/app/leads/exportar" style={{ color: "inherit", textDecoration: "underline" }}>
            Descargar CSV
          </a>
        </div>
      </div>
      <p style={{ color: "#9ca3af", marginTop: "0.4rem", marginBottom: "2rem" }}>
        Hola {user.nombre}, aquí entran las peticiones desde la landing y las
        páginas de demo. Cambia el estado conforme avanza la negociación.
      </p>

      <section style={{ background: "rgba(37,211,102,0.07)", border: "1px solid rgba(37,211,102,0.35)", borderRadius: 14, padding: "1.1rem 1.2rem", marginBottom: "1.8rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.8rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Diagnósticos · escríbeles ya por WhatsApp (también los que se quedan a medias)</h2>
          <span style={{ fontSize: "0.82rem", color: "#9ca3af" }}>
            {diagnosticos.filter((l) => l.estado === "nuevo").length} sin contestar · los nuevos arriba
          </span>
        </div>
        {diagnosticos.length === 0 ? (
          <div style={{ color: "#9ca3af", fontSize: "0.92rem" }}>Todavía nadie ha rellenado el diagnóstico.</div>
        ) : (
          <div style={{ display: "grid", gap: "0.5rem" }}>
            {diagnosticos.map((lead) => {
              const nuevo = lead.estado === "nuevo";
              const recurso = lead.origen.includes(":") ? getRecurso(lead.origen.split(":")[1])?.titulo : null;
              const aMedias = lead.origen.startsWith("diagnostico-a-medias");
              const donde = aMedias ? (lead.mensaje ?? "").split("\n")[0].replace(/^Diagnóstico a medias\.\s*/, "") : "";
              return (
                <div key={lead.id} style={{ display: "flex", alignItems: "center", gap: "0.9rem", flexWrap: "wrap", background: nuevo ? "rgba(37,211,102,0.1)" : "rgba(0,0,0,0.2)", borderRadius: 10, padding: "0.7rem 0.8rem" }}>
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div style={{ fontWeight: 600 }}>
                      {lead.nombre}{" "}
                      {aMedias && (
                        <span style={{ fontWeight: 700, fontSize: "0.72rem", color: "#0b1a10", background: "#f5b342", borderRadius: 999, padding: "1px 8px", marginRight: 6 }}>
                          A medias
                        </span>
                      )}
                      <span style={{ fontWeight: 400, fontSize: "0.8rem", color: nuevo ? "#25d366" : "#9ca3af" }}>
                        {nuevo ? "Sin contestar" : estadoLabel(lead.estado)} · {haceCuanto(lead.created_at)}{recurso ? ` · vino de «${recurso}»` : ""}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#9ca3af", marginTop: 2 }}>
                      {aMedias && <span style={{ color: "#f5b342" }}>{donde} </span>}
                      {respuestasDiagnostico(lead.mensaje).join(" · ")}
                    </div>
                  </div>
                  {lead.telefono && (
                    <>
                      <a
                        href={enlaceWhatsApp(lead.telefono, mensajeDiagnostico(lead.nombre, lead.origen))}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ background: "#25d366", color: "#0b1a10", fontWeight: 700, borderRadius: 999, padding: "0.35rem 0.85rem", textDecoration: "none", fontSize: "0.85rem" }}
                      >
                        WhatsApp
                      </a>
                      <a href={`tel:${lead.telefono}`} style={{ color: "#cdcdd9" }}>📞 {lead.telefono}</a>
                    </>
                  )}
                  {nuevo && (
                    <form action={cambiarEstado}>
                      <input type="hidden" name="id" value={lead.id} />
                      <input type="hidden" name="estado" value="contactado" />
                      <button type="submit" className="vqr-filter-chip">Ya le escribí</button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {variosRecursos.length > 0 && (
        <section style={{ background: "rgba(245,179,66,0.07)", border: "1px solid rgba(245,179,66,0.4)", borderRadius: 14, padding: "1.1rem 1.2rem", marginBottom: "1.8rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.8rem" }}>
            <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Han pedido 2 recursos o más · llámales</h2>
            <span style={{ fontSize: "0.82rem", color: "#9ca3af" }}>
              {variosRecursos.filter((r) => r.lead.estado === "nuevo").length} sin llamar · los que faltan arriba
            </span>
          </div>
          <div style={{ display: "grid", gap: "0.5rem" }}>
            {variosRecursos.map(({ lead, slugs, ultimo }) => (
              <div key={lead.id} style={{ display: "flex", alignItems: "center", gap: "0.9rem", flexWrap: "wrap", background: "rgba(0,0,0,0.2)", borderRadius: 10, padding: "0.6rem 0.8rem" }}>
                <strong style={{ fontSize: "1.15rem", color: "#f5b342", minWidth: 42 }}>{slugs.length}</strong>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ fontWeight: 600 }}>
                    {lead.nombre}
                    {lead.estado !== "nuevo" && <span style={{ fontWeight: 400, color: "#9ca3af" }}> · {lead.estado}</span>}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
                    {slugs.map((s) => getRecurso(s)?.titulo ?? s).join(" · ")} · el último {haceCuanto(ultimo)}
                  </div>
                </div>
                {lead.telefono && (
                  <a href={`tel:${lead.telefono}`} style={{ color: "#cdcdd9" }}>📞 {lead.telefono}</a>
                )}
                {lead.estado === "nuevo" && (
                  <form action={cambiarEstado}>
                    <input type="hidden" name="id" value={lead.id} />
                    <input type="hidden" name="estado" value="contactado" />
                    <button type="submit" className="vqr-filter-chip">Ya le llamé</button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {Object.keys(puntos).length > 0 && (
        <section style={{ background: "rgba(94,230,216,0.06)", border: "1px solid rgba(94,230,216,0.25)", borderRadius: 14, padding: "1.1rem 1.2rem", marginBottom: "1.8rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.8rem" }}>
            <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Para llamar hoy · los {MAX_PARA_LLAMAR} con más puntos y al menos un clic o una respuesta</h2>
            <span style={{ fontSize: "0.82rem", color: "#9ca3af" }}>
              Abrir 2 · clic 6 · contestar 8 · otro recurso 10 ·{" "}
              {resumenAB.map((r) => `Versión ${r.v}: ${r.contactos} contactos, ${r.calientes} con clic o respuesta, media ${r.media}`).join(" · ")}
            </span>
          </div>
          {paraLlamar.length === 0 ? (
            <div style={{ color: "#9ca3af", fontSize: "0.92rem" }}>Nadie ha hecho clic ni ha contestado todavía.</div>
          ) : (
            <div style={{ display: "grid", gap: "0.5rem" }}>
              {paraLlamar.map(({ lead, p }) => {
                const slug = lead.origen.startsWith("recurso:") ? lead.origen.slice("recurso:".length) : "";
                return (
                  <div key={lead.id} style={{ display: "flex", alignItems: "center", gap: "0.9rem", flexWrap: "wrap", background: "rgba(0,0,0,0.2)", borderRadius: 10, padding: "0.6rem 0.8rem" }}>
                    <strong style={{ fontSize: "1.15rem", color: "#5ee6d8", minWidth: 42 }}>{p.total}</strong>
                    <div style={{ flex: 1, minWidth: 180 }}>
                      <div style={{ fontWeight: 600 }}>{lead.nombre}</div>
                      <div style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
                        {getRecurso(slug)?.titulo ?? lead.origen} · {p.version === "-" ? "contacto anterior" : `versión ${p.version}`} · {p.aperturas} aperturas, {p.clics} clics, {p.respuestas} respuestas, {p.recursos} recursos
                      </div>
                    </div>
                    {lead.telefono && (
                      <a href={`tel:${lead.telefono}`} style={{ color: "#cdcdd9" }}>📞 {lead.telefono}</a>
                    )}
                    <form action={contesto}>
                      <input type="hidden" name="email" value={lead.email} />
                      <button type="submit" className="vqr-filter-chip">Ha contestado +8</button>
                    </form>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Filtros */}
      <div className="vqr-filters-grid">
        <div className="vqr-filter-group">
          <div className="vqr-filter-label">Estado</div>
          <div className="vqr-filter-chips">
            {FILTROS_ESTADO.map((f) => {
              const active = f.value === filtros.estado;
              const count =
                f.value === "todos"
                  ? total
                  : (contadores[f.value as keyof typeof contadores] ?? 0);
              return (
                <Link
                  key={f.value}
                  href={hrefFiltros({ ...filtros, estado: f.value })}
                  className={`vqr-filter-chip ${active ? "vqr-filter-chip-active" : ""}`}
                  style={
                    active && f.color
                      ? { background: `${f.color}22`, borderColor: `${f.color}66`, color: f.color }
                      : undefined
                  }
                >
                  {f.color && (
                    <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: 999, background: f.color, marginRight: 6, verticalAlign: "middle" }} />
                  )}
                  {f.label} <span style={{ opacity: 0.7 }}>({count})</span>
                </Link>
              );
            })}
          </div>
        </div>
        {filtrosActivos && (
          <Link href="/app/leads" className="vqr-filter-clear">
            Limpiar filtros
          </Link>
        )}
      </div>

      {leads.length === 0 ? (
        <div className="vqr-todo-empty">
          {filtrosActivos
            ? "Ninguna solicitud coincide con esos filtros."
            : "Aún no hay solicitudes. Cuando alguien rellene el form de la landing aparecerán aquí."}
        </div>
      ) : (
        <LeadsList
          leads={leads}
          cambiarEstadoAction={cambiarEstado}
          guardarAction={guardarNotas}
          borrarAction={borrar}
          puntos={puntosTarjeta}
          contestoAction={contesto}
        />
      )}
    </div>
  );
}
