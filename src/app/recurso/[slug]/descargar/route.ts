import path from "node:path";
import { promises as fs } from "node:fs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getRecurso } from "@/lib/recursos";
import { cuentaActual, recursoPedido, recursosDeCuenta } from "@/lib/cuentas";

// Descarga privada de un recurso con `archivo`: solo para quien lo ha pedido en
// /recurso/<slug> (cookie del formulario) o entra con su cuenta y lo tiene.
// Sin eso, a Mis recursos para entrar con su correo y su contraseña.
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recurso = getRecurso(slug);
  if (!recurso?.archivo) return new NextResponse("No disponible", { status: 404 });

  let puede = recursoPedido(slug, (await cookies()).get(`rec_${slug}`)?.value);
  if (!puede) {
    try {
      const cuenta = await cuentaActual();
      puede = !!cuenta && (await recursosDeCuenta(cuenta.id)).includes(slug);
    } catch (err) {
      console.error("[recurso] no se pudo comprobar la cuenta", slug, err);
    }
  }
  if (!puede) {
    // Detrás del proxy, req.url puede llegar con la dirección interna: se usa la del navegador.
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    const proto = req.headers.get("x-forwarded-proto") ?? (process.env.NODE_ENV === "production" ? "https" : "http");
    const base = host ? `${proto}://${host}` : req.url;
    return NextResponse.redirect(new URL(`/mis-recursos?r=${slug}`, base));
  }

  let datos: Buffer;
  try {
    datos = await fs.readFile(path.join(process.cwd(), "privado", "recursos", path.basename(recurso.archivo.fichero)));
  } catch (err) {
    console.error("[recurso] falta el archivo", slug, err);
    return new NextResponse("El archivo no está disponible ahora mismo. Prueba en unos minutos.", { status: 503 });
  }
  return new NextResponse(new Uint8Array(datos), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(recurso.archivo.nombre)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
