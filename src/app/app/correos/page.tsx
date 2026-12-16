import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { correosConNumeros, marcarEnNurturing, LISTON, DIAS_DE_MEDICION, ENVIOS_MINIMOS, type Correo, type Estado } from "@/lib/correos-validados";

export const dynamic = "force-dynamic";

// Solo para Héctor, igual que Programa y Ajustes del correo.
const EMAIL_HECTOR = "cavani@vertice.com";

async function soloHector() {
  const user = await getSession();
  if (!user || user.email !== EMAIL_HECTOR) notFound();
}

const caja: React.CSSProperties = {
  background: "rgba(255,255,255,0.03)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 14,
  padding: "1.3rem 1.4rem",
  marginBottom: "1.5rem",
};

const ESTADOS: Record<Estado, { texto: string; color: string; que: string }> = {
  validado: { texto: "Validado", color: "#4ade80", que: "Pásalo al nurturing" },
  casi: { texto: "Casi", color: "#fbbf24", que: "Pasa una de las dos" },
  descartado: { texto: "Descartado", color: "#f87171", que: "Otro ángulo del mismo problema" },
  midiendo: { texto: "Midiendo", color: "#94a3b8", que: `Espera a que pasen ${DIAS_DE_MEDICION} días` },
  "sin-envios": { texto: "Sin envíos", color: "#6b7280", que: "Todavía no le ha llegado a nadie" },
};

function fecha(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short", timeZone: "Europe/Madrid" });
}

function Pastilla({ estado }: { estado: Estado }) {
  const e = ESTADOS[estado];
  return (
    <span style={{ padding: "0.2rem 0.6rem", borderRadius: 999, fontSize: "0.78rem", fontWeight: 600, color: e.color, border: `1px solid ${e.color}66`, whiteSpace: "nowrap" }}>
      {e.texto}
    </span>
  );
}

function Cifra({ pct, n, liston }: { pct: number; n: number; liston: number }) {
  return (
    <span style={{ color: pct >= liston ? "#4ade80" : "#d1d5db", whiteSpace: "nowrap" }}>
      {pct.toLocaleString("es-ES")} % <span style={{ color: "#6b7280", fontSize: "0.8rem" }}>({n})</span>
    </span>
  );
}

const th: React.CSSProperties = { textAlign: "left", padding: "0.5rem 0.6rem", fontSize: "0.75rem", color: "#9ca3af", fontWeight: 500, borderBottom: "1px solid rgba(255,255,255,0.08)" };
const td: React.CSSProperties = { padding: "0.65rem 0.6rem", borderBottom: "1px solid rgba(255,255,255,0.05)", verticalAlign: "top", fontSize: "0.9rem" };

export default async function CorreosPage() {
  await soloHector();
  const datos = await correosConNumeros();

  async function alternar(formData: FormData) {
    "use server";
    await soloHector();
    const id = String(formData.get("id") ?? "");
    if (id) await marcarEnNurturing(id, formData.get("dentro") === "1");
    revalidatePath("/app/correos");
  }

  const validados = datos.campanas.filter((c) => c.estado === "validado");
  const porPasar = validados.filter((c) => !c.enNurturing);
  const dentro = datos.campanas.filter((c) => c.enNurturing);

  const fila = (c: Correo, conBoton: boolean) => (
    <tr key={c.id}>
      <td style={td}>
        <div style={{ fontWeight: 600 }}>{c.asunto || c.nombre}</div>
        <div style={{ color: "#6b7280", fontSize: "0.8rem" }}>
          {c.origen === "campaña" ? `${c.nombre} · ${fecha(c.enviadoEl)}` : c.nombre}
          {c.enviados < ENVIOS_MINIMOS ? " · pocos envíos, tómalo con cuidado" : ""}
        </div>
      </td>
      <td style={{ ...td, color: "#d1d5db" }}>{c.enviados}</td>
      <td style={td}><Cifra pct={c.pctAperturas} n={c.aperturas} liston={LISTON.aperturas} /></td>
      <td style={td}><Cifra pct={c.pctClics} n={c.clics} liston={LISTON.clics} /></td>
      <td style={td}>
        <Pastilla estado={c.estado} />
        <div style={{ color: "#9ca3af", fontSize: "0.78rem", marginTop: 4 }}>
          {c.enNurturing
            ? "Ya está en el nurturing"
            : c.estado === "casi"
              ? c.pctAperturas >= LISTON.aperturas
                ? "Abre bien: cambia el cuerpo o el enlace para que hagan clic"
                : "Hacen clic: cambia el asunto para que lo abran más"
              : ESTADOS[c.estado].que}
        </div>
      </td>
      {conBoton && (
        <td style={td}>
          {(c.estado === "validado" || c.enNurturing) && (
            <form action={alternar}>
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="dentro" value={c.enNurturing ? "0" : "1"} />
              <button
                type="submit"
                style={{
                  padding: "0.4rem 0.7rem",
                  borderRadius: 8,
                  border: c.enNurturing ? "1px solid rgba(255,255,255,0.15)" : "none",
                  background: c.enNurturing ? "transparent" : "#5ee6d8",
                  color: c.enNurturing ? "#9ca3af" : "#0b1220",
                  fontWeight: 600,
                  fontSize: "0.8rem",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {c.enNurturing ? "Quitar marca" : "Ya lo he pasado"}
              </button>
            </form>
          )}
        </td>
      )}
    </tr>
  );

  return (
    <div style={{ maxWidth: 1000 }}>
      <div style={{ fontSize: "0.78rem", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.5rem" }}>
        Despacha IA
      </div>
      <h1 style={{ fontSize: "2rem", margin: "0 0 0.4rem", letterSpacing: "-0.02em" }}>Correos</h1>
      <p style={{ color: "#9ca3af", marginTop: 0, marginBottom: "1.6rem", lineHeight: 1.5 }}>
        Un correo de la lista general pasa al nurturing cuando lo abre el {LISTON.aperturas} % o más y hace clic el {LISTON.clics} % o más.
        Se mide a los {DIAS_DE_MEDICION} días del envío. Revisión: los lunes a las 9.
      </p>

      {datos.error && <div style={{ ...caja, borderColor: "#f8717166", color: "#f87171" }}>{datos.error}</div>}

      {!datos.error && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.8rem", marginBottom: "1.5rem" }}>
          {[
            { n: porPasar.length, t: "validados por pasar al nurturing", c: porPasar.length ? "#4ade80" : "#d1d5db" },
            { n: dentro.length, t: "correos ya en el nurturing", c: "#5ee6d8" },
            { n: datos.campanas.length, t: "campañas enviadas a la general", c: "#d1d5db" },
          ].map((k) => (
            <div key={k.t} style={{ ...caja, marginBottom: 0 }}>
              <div style={{ fontSize: "2rem", fontWeight: 700, color: k.c }}>{k.n}</div>
              <div style={{ color: "#9ca3af", fontSize: "0.85rem" }}>{k.t}</div>
            </div>
          ))}
        </div>
      )}

      {porPasar.length > 0 && (
        <section style={{ ...caja, borderColor: "#4ade8066" }}>
          <h2 style={{ fontSize: "1.05rem", margin: "0 0 0.6rem", color: "#4ade80" }}>Para pasar hoy al nurturing</h2>
          <p style={{ margin: "0 0 0.4rem", color: "#d1d5db", fontSize: "0.9rem", lineHeight: 1.5 }}>
            En MailerLite, abre la automatización «Nurturing», añade un correo al final y copia este. Después pulsa «Ya lo he pasado».
          </p>
          <ul style={{ margin: 0, paddingLeft: "1.2rem", color: "#d1d5db", fontSize: "0.9rem", lineHeight: 1.7 }}>
            {porPasar.map((c) => (
              <li key={c.id}>{c.asunto || c.nombre}</li>
            ))}
          </ul>
        </section>
      )}

      {!datos.error && (
        <section style={caja}>
          <h2 style={{ fontSize: "1.05rem", margin: "0 0 0.8rem" }}>Lista general (campañas)</h2>
          {datos.campanas.length === 0 ? (
            <p style={{ color: "#9ca3af", margin: 0 }}>Todavía no hay campañas enviadas.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={th}>Correo</th>
                    <th style={th}>Enviados</th>
                    <th style={th}>Aperturas</th>
                    <th style={th}>Clics</th>
                    <th style={th}>Estado</th>
                    <th style={th}></th>
                  </tr>
                </thead>
                <tbody>{datos.campanas.map((c) => fila(c, true))}</tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {!datos.error && (
        <section style={caja}>
          <h2 style={{ fontSize: "1.05rem", margin: "0 0 0.4rem" }}>Flujos automáticos</h2>
          <p style={{ margin: "0 0 0.9rem", color: "#9ca3af", fontSize: "0.85rem" }}>
            Bienvenida, reactivación y nurturing, correo a correo, con el mismo listón. Sirve para ver cuál hay que mejorar.
          </p>
          {datos.errorFlujos && <p style={{ color: "#f87171", fontSize: "0.85rem" }}>No se pudieron leer: {datos.errorFlujos}</p>}
          {datos.flujos.map((f) => (
            <div key={f.flujo} style={{ marginBottom: "1.2rem" }}>
              <div style={{ fontWeight: 600, marginBottom: "0.3rem" }}>
                {f.flujo} <span style={{ color: f.activo ? "#4ade80" : "#6b7280", fontSize: "0.8rem", fontWeight: 400 }}>{f.activo ? "· activo" : "· apagado"}</span>
              </div>
              {f.correos.length === 0 ? (
                <p style={{ color: "#6b7280", fontSize: "0.85rem", margin: 0 }}>Sin envíos todavía.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>{f.correos.map((c) => fila(c, false))}</tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
