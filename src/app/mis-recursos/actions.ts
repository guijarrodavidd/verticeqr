"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getRecurso } from "@/lib/recursos";
import {
  abrirSesionCuenta,
  apuntarFallo,
  bloqueado,
  cerrarSesionCuenta,
  claveIntentos,
  entrarConCorreo,
  olvidarFallos,
} from "@/lib/cuentas";

// Entrada en Mis recursos con correo y contraseña. `r` es el recurso del que
// venía (la descarga sin sesión le manda aquí): al entrar se le devuelve a él.
export async function entrar(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const clave = String(formData.get("clave") ?? "");
  const r = String(formData.get("r") ?? "");
  const vuelta = getRecurso(r)?.archivo ? r : "";
  const conR = vuelta ? `&r=${vuelta}` : "";
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
  const claves = [claveIntentos(email), `i:${ip}`];

  if (bloqueado(claves)) redirect(`/mis-recursos?acceso=espera${conR}`);
  let cuenta: Awaited<ReturnType<typeof entrarConCorreo>> = null;
  try {
    cuenta = await entrarConCorreo(email, clave);
  } catch (err) {
    console.error("[mis-recursos] no se pudo comprobar la cuenta", err);
    redirect(`/mis-recursos?acceso=caida${conR}`);
  }
  if (!cuenta) {
    apuntarFallo(claves);
    redirect(`/mis-recursos?acceso=no${conR}`);
  }
  // Solo se borra el contador del correo: el de la conexión sigue, para que entrar
  // con una cuenta propia no sirva para seguir probando con otras.
  olvidarFallos([claves[0]]);
  await abrirSesionCuenta(cuenta.id);
  redirect(vuelta ? `/mis-recursos?listo=${vuelta}` : "/mis-recursos");
}

export async function salir() {
  await cerrarSesionCuenta();
  redirect("/mis-recursos");
}
