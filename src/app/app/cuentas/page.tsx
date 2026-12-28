import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { listarCuentas, ponerClaveNueva } from "@/lib/cuentas";
import { getRecurso } from "@/lib/recursos";
import { Copiar } from "@/app/programa/aula/Copiar";

// Cuentas de los recursos con correo y contraseña (Mis recursos). Solo lo ve
// Héctor. Sirve para dar una contraseña provisional a quien la ha olvidado.
export const dynamic = "force-dynamic";

const DUENO = "cavani";
const COOKIE_CLAVE = "rc_clave_nueva";

export default async function CuentasPage({ searchParams }: { searchParams: Promise<{ para?: string }> }) {
  if ((await getSession())?.id !== DUENO) notFound();
  const { para } = await searchParams;
  const cuentas = await listarCuentas();

  async function claveNueva(formData: FormData) {
    "use server";
    if ((await getSession())?.id !== DUENO) notFound();
    const id = Number(formData.get("id"));
    const clave = await ponerClaveNueva(id);
    // La contraseña viaja en una cookie del panel unos minutos, nunca en la dirección.
    (await cookies()).set(COOKIE_CLAVE, `${id}:${clave}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/app/cuentas",
      maxAge: 15 * 60,
    });
    redirect(`/app/cuentas?para=${id}`);
  }

  const elegida = para ? cuentas.find((c) => c.id === Number(para)) : undefined;
  const recordada = (await cookies()).get(COOKIE_CLAVE)?.value ?? "";
  const sep = recordada.indexOf(":");
  const clave = elegida && sep > 0 && Number(recordada.slice(0, sep)) === elegida.id ? recordada.slice(sep + 1) : "";
  const mensaje = elegida && clave
    ? `Hola ${elegida.nombre.split(" ")[0]}, te he puesto una contraseña nueva para Mis recursos.\n\nEntra en verticeqr.com/mis-recursos con tu correo y esta contraseña:\n\nCorreo: ${elegida.email}\nContraseña: ${clave}`
    : "";

  return (
    <div style={{ maxWidth: 1100, display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: "1.6rem" }}>Cuentas de recursos</h1>
        <p style={{ margin: "6px 0 0", color: "#5b6470" }}>
          {cuentas.length === 1 ? "1 cuenta" : `${cuentas.length} cuentas`}. Se crean al pedir un recurso que pide correo y
          contraseña. Cada persona entra en verticeqr.com/mis-recursos y ahí tiene lo que ha pedido.
        </p>
      </div>

      {mensaje && (
        <section style={{ background: "#ecfdf9", border: "1px solid #087f7b", borderRadius: 12, padding: 16 }}>
          <b>Contraseña nueva de {elegida!.nombre}</b>
          <p style={{ margin: "6px 0 10px", color: "#5b6470" }}>La anterior ya no vale. Mándale este mensaje desde tu correo.</p>
          <pre id="clave-nueva" style={{ whiteSpace: "pre-wrap", margin: "0 0 10px", fontFamily: "inherit" }}>{mensaje}</pre>
          <Copiar texto={mensaje} destino="clave-nueva" />
        </section>
      )}

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "#5b6470" }}>
              <th style={{ padding: 8 }}>Nombre</th>
              <th style={{ padding: 8 }}>Correo</th>
              <th style={{ padding: 8 }}>Teléfono</th>
              <th style={{ padding: 8 }}>Recursos</th>
              <th style={{ padding: 8 }}>Alta</th>
              <th style={{ padding: 8 }}>Último acceso</th>
              <th style={{ padding: 8 }} />
            </tr>
          </thead>
          <tbody>
            {cuentas.map((c) => (
              <tr key={c.id} style={{ borderTop: "1px solid #e5e7eb" }}>
                <td style={{ padding: 8 }}>{c.nombre}</td>
                <td style={{ padding: 8 }}>{c.email}</td>
                <td style={{ padding: 8 }}>{c.telefono}</td>
                <td style={{ padding: 8 }}>{c.recursos.map((s) => getRecurso(s)?.titulo ?? s).join(" · ")}</td>
                <td style={{ padding: 8, whiteSpace: "nowrap" }}>{c.fecha_alta}</td>
                <td style={{ padding: 8, whiteSpace: "nowrap" }}>{c.ultimo_acceso ?? "—"}</td>
                <td style={{ padding: 8 }}>
                  <form action={claveNueva}>
                    <input type="hidden" name="id" value={c.id} />
                    <button type="submit">Contraseña nueva</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
