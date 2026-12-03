import { getSession } from "@/lib/auth";
import { listarLeads } from "@/lib/leads";

export const dynamic = "force-dynamic";

// Descarga de todos los leads en CSV (para pasarlos a la herramienta de correo).
// Solo con sesión iniciada en el panel.
export async function GET() {
  if (!(await getSession())) return new Response("No autorizado", { status: 401 });

  const leads = await listarLeads({ estado: "todos" });
  const celda = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const acepta = (m: string | null) => {
    const r = /Acepta recibir información: (sí|no)/.exec(m ?? "");
    return r ? r[1] : "";
  };
  const cabecera = ["id", "fecha", "nombre", "email", "telefono", "origen", "acepta", "estado", "mensaje"];
  const filas = leads.map((l) =>
    [l.id, new Date(l.created_at).toISOString(), l.nombre, l.email, l.telefono, l.origen, acepta(l.mensaje), l.estado, l.mensaje]
      .map(celda)
      .join(","),
  );
  const csv = "﻿" + [cabecera.join(","), ...filas].join("\n");
  const hoy = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${hoy}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
