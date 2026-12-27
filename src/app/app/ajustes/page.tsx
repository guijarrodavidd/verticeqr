import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { guardarAjuste, borrarAjuste } from "@/lib/ajustes";
import { estadoMailerLite, probarClave, contarAnteriores, pasarAnteriores, ultimoFallo } from "@/lib/mailerlite";

export const dynamic = "force-dynamic";

// Solo para Héctor, igual que la sección Programa.
const EMAIL_HECTOR = "cavani@vertice.com";

async function soloHector() {
  const user = await getSession();
  if (!user || user.email !== EMAIL_HECTOR) notFound();
}

const caja: React.CSSProperties = {
  background: "rgba(255,255,255,0.03)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 14,
  padding: "1.4rem 1.5rem",
  marginBottom: "1.5rem",
};
const campo: React.CSSProperties = {
  width: "100%",
  padding: "0.65rem 0.8rem",
  borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.15)",
  background: "rgba(0,0,0,0.25)",
  color: "inherit",
  fontSize: "0.95rem",
};
const boton: React.CSSProperties = {
  padding: "0.6rem 1.1rem",
  borderRadius: 10,
  border: "none",
  background: "#5ee6d8",
  color: "#0b1220",
  fontWeight: 600,
  cursor: "pointer",
};

type SP = { ok?: string; error?: string };

export default async function AjustesPage({ searchParams }: { searchParams: Promise<SP> }) {
  await soloHector();
  const sp = await searchParams;
  const [estado, pendientes, fallo] = await Promise.all([estadoMailerLite(), contarAnteriores().catch(() => null), ultimoFallo()]);
  const totalPendientes = pendientes ? pendientes.hector + pendientes.vertice : 0;

  async function guardar(formData: FormData) {
    "use server";
    await soloHector();
    const clave = String(formData.get("clave") ?? "").trim();
    const grupo = String(formData.get("grupo") ?? "").trim();
    if (!grupo) redirect("/app/ajustes?error=" + encodeURIComponent("Falta el id del grupo."));
    if (clave) {
      const fallo = await probarClave(clave, grupo);
      if (fallo) redirect("/app/ajustes?error=" + encodeURIComponent(fallo));
      await guardarAjuste("mailerlite_api_key", clave);
    }
    await guardarAjuste("mailerlite_group_hector", grupo);
    const grupoA = String(formData.get("grupoA") ?? "").trim();
    const grupoB = String(formData.get("grupoB") ?? "").trim();
    if (grupoA) await guardarAjuste("mailerlite_group_a", grupoA);
    else await borrarAjuste("mailerlite_group_a");
    if (grupoB) await guardarAjuste("mailerlite_group_b", grupoB);
    else await borrarAjuste("mailerlite_group_b");
    redirect("/app/ajustes?ok=" + encodeURIComponent("Guardado. Los contactos nuevos ya pasan a MailerLite."));
  }

  async function quitar() {
    "use server";
    await soloHector();
    await borrarAjuste("mailerlite_api_key");
    redirect("/app/ajustes?ok=" + encodeURIComponent("Clave borrada. Los contactos nuevos dejan de pasar a MailerLite."));
  }

  async function pasar() {
    "use server";
    await soloHector();
    // Primero los de los recursos de Héctor y, cuando no quedan, los de Vértice.
    let r = await pasarAnteriores("hector");
    if (!r.error && r.enviados === 0 && r.quedan === 0) r = await pasarAnteriores("vertice");
    else if (!r.error && r.quedan === 0) {
      const v = await contarAnteriores();
      r = { ...r, quedan: v.vertice };
    }
    if (r.error) redirect("/app/ajustes?error=" + encodeURIComponent(r.error));
    if (r.fallos && !r.enviados) redirect("/app/ajustes?error=" + encodeURIComponent(`No ha pasado ninguno. MailerLite dice: ${r.detalle ?? "sin detalle"}`));
    const msg =
      `Pasados ${r.enviados}` +
      (r.fallos ? `, ${r.fallos} con error (${r.detalle ?? "sin detalle"})` : "") +
      (r.quedan > 0 ? `. Quedan ${r.quedan}: vuelve a pulsar el botón.` : ". No queda ninguno.");
    redirect("/app/ajustes?ok=" + encodeURIComponent(msg));
  }

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ fontSize: "0.78rem", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.5rem" }}>
        Despacha IA
      </div>
      <h1 style={{ fontSize: "2rem", margin: "0 0 0.4rem", letterSpacing: "-0.02em" }}>Ajustes del correo</h1>
      <p style={{ color: "#9ca3af", marginTop: 0, marginBottom: "2rem" }}>
        Cada persona que pide un recurso pasa a MailerLite con el nombre del recurso, y eso arranca la bienvenida.
      </p>

      {sp.ok && (
        <div style={{ ...caja, borderColor: "#4ade8066", color: "#4ade80" }}>{sp.ok}</div>
      )}
      {sp.error && (
        <div style={{ ...caja, borderColor: "#f8717166", color: "#f87171" }}>{sp.error}</div>
      )}

      <section style={caja}>
        <h2 style={{ fontSize: "1.1rem", margin: "0 0 0.8rem" }}>MailerLite</h2>
        <p style={{ margin: "0 0 1rem", color: estado.conectado ? "#4ade80" : "#fbbf24" }}>
          {estado.conectado
            ? `Conectado con la clave que termina en …${estado.terminaEn}` +
              (estado.origenClave === "servidor" ? " (está en el servidor)." : ".")
            : "Sin conectar: falta la clave."}
        </p>
        <form action={guardar} style={{ display: "grid", gap: "0.9rem" }}>
          <label style={{ display: "grid", gap: "0.35rem" }}>
            <span style={{ fontSize: "0.88rem", color: "#9ca3af" }}>
              Clave de API (MailerLite → Integraciones → MailerLite API). Se comprueba antes de guardarla y aquí solo se ven los 4 últimos caracteres.
            </span>
            <input name="clave" type="password" autoComplete="off" placeholder={estado.conectado ? "Déjalo vacío para mantener la actual" : "Pega aquí la clave"} style={campo} />
          </label>
          <label style={{ display: "grid", gap: "0.35rem" }}>
            <span style={{ fontSize: "0.88rem", color: "#9ca3af" }}>Id del grupo «Recursos Héctor»</span>
            <input name="grupo" defaultValue={estado.grupoHector ?? ""} style={campo} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.8rem" }}>
            <label style={{ display: "grid", gap: "0.35rem" }}>
              <span style={{ fontSize: "0.88rem", color: "#9ca3af" }}>Id del grupo «Bienvenida A» (comprar tiempo)</span>
              <input name="grupoA" defaultValue={estado.grupoA ?? ""} style={campo} />
            </label>
            <label style={{ display: "grid", gap: "0.35rem" }}>
              <span style={{ fontSize: "0.88rem", color: "#9ca3af" }}>Id del grupo «Bienvenida B» (directa a la llamada)</span>
              <input name="grupoB" defaultValue={estado.grupoB ?? ""} style={campo} />
            </label>
          </div>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "#9ca3af" }}>
            Cada contacto nuevo entra al azar en A o en B, y cada grupo dispara su automatización. Sin estos dos ids, entran solo en «Recursos Héctor».
          </p>
          <div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap" }}>
            <button type="submit" style={boton}>Guardar</button>
          </div>
        </form>
        {estado.conectado && estado.origenClave === "panel" && (
          <form action={quitar} style={{ marginTop: "0.8rem" }}>
            <button type="submit" style={{ ...boton, background: "transparent", color: "#f87171", border: "1px solid #f8717166" }}>
              Borrar la clave
            </button>
          </form>
        )}
      </section>

      <section style={caja}>
        {fallo && (
          <p style={{ margin: "0 0 1rem", color: "#f87171", fontSize: "0.9rem" }}>Último alta que falló: {fallo}</p>
        )}
        <h2 style={{ fontSize: "1.1rem", margin: "0 0 0.8rem" }}>Contactos de antes</h2>
        <p style={{ margin: "0 0 0.8rem", color: "#9ca3af" }}>
          Los que pidieron un recurso desde el 3 de diciembre a las 11:08 (lo de antes entró con la importación) y no están en MailerLite: se comprueba uno a uno con MailerLite cada vez que abres esta página. Las pruebas no cuentan.
          {pendientes ? ` Pendientes de pasar: ${totalPendientes} (${pendientes.hector} de recursos de Héctor y ${pendientes.vertice} de Vértice).` : ""}
        </p>
        <p style={{ margin: "0 0 1rem", color: "#fbbf24", fontSize: "0.9rem" }}>
          Entran en Bienvenida A o B y les llega el correo 1 con su recurso. A quien ya está en una bienvenida solo se le rellenan el recurso y el enlace,
          y a quien se dio de baja no se le toca. Pasa hasta 80 por clic.
        </p>
        {pendientes && pendientes.quienes.length > 0 && (
          <ul style={{ margin: "0 0 1rem", paddingLeft: "1.2rem", color: "#d1d5db", fontSize: "0.85rem", lineHeight: 1.6 }}>
            {pendientes.quienes.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        )}
        <form action={pasar}>
          <button type="submit" disabled={!estado.conectado || !totalPendientes} style={{ ...boton, opacity: !estado.conectado || !totalPendientes ? 0.4 : 1 }}>
            Pasar a MailerLite
          </button>
        </form>
      </section>
    </div>
  );
}
