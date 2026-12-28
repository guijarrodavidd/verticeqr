import type { Metadata } from "next";
import { getRecurso, type Recurso } from "@/lib/recursos";
import { cuentaActual, recursosDeCuenta } from "@/lib/cuentas";
import { AutoDescarga } from "../recurso/AutoDescarga";
import { Cabecera, Pie } from "../recurso/Marca";
import styles from "../recurso/recurso.module.css";
import m from "./mis-recursos.module.css";
import { entrar, salir } from "./actions";

export const metadata: Metadata = { title: "Mis recursos — Héctor García", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ acceso?: string; r?: string; listo?: string }> };

const AVISOS: Record<string, string> = {
  no: "El correo o la contraseña no coinciden.",
  espera: "Demasiados intentos seguidos. Prueba otra vez dentro de 15 minutos.",
  caida: "No podemos abrir tu cuenta ahora mismo. Prueba otra vez en unos minutos.",
};

// Sin correo transaccional, la contraseña olvidada se pide por correo a Héctor,
// que saca una provisional en /app/cuentas.
const OLVIDO = `mailto:hector@despachaia.com?subject=${encodeURIComponent("He olvidado la contraseña de Mis recursos")}&body=${encodeURIComponent("Hola Héctor, he olvidado la contraseña de Mis recursos. Te escribo desde el correo con el que me apunté.")}`;

export default async function MisRecursosPage({ searchParams }: Props) {
  const { acceso, r, listo } = await searchParams;
  let cuenta: Awaited<ReturnType<typeof cuentaActual>> = null;
  let caida = false;
  try {
    cuenta = await cuentaActual();
  } catch (err) {
    console.error("[mis-recursos] no se pudo leer la sesión", err);
    caida = true;
  }

  if (!cuenta) {
    const pedido = r ? getRecurso(r) : undefined;
    return (
      <main className={`${styles.page} ${styles.hector}`}>
        <section className={styles.hero}>
          <Cabecera hector oscuro />
          <div className={m.centro}>
            <div className={styles.cardMarco}>
              <h1 className={styles.cardTitle}>Mis recursos</h1>
              <p className={styles.cardSub}>
                {pedido
                  ? `Entra con tu correo y tu contraseña para descargar «${pedido.titulo}».`
                  : "Entra con el correo y la contraseña que elegiste al pedir tu recurso."}
              </p>
              <div className={styles.card}>
                <form action={entrar} className={styles.form}>
                  <input type="hidden" name="r" value={pedido ? pedido.slug : ""} />
                  {(caida ? AVISOS.caida : acceso && AVISOS[acceso]) && (
                    <div className={styles.error} role="alert">{caida ? AVISOS.caida : AVISOS[acceso!]}</div>
                  )}
                  <label className={styles.field}>
                    <span>Email</span>
                    <input name="email" type="email" required autoComplete="username" inputMode="email" autoCapitalize="none" placeholder="ejemplo@email.com" />
                  </label>
                  <label className={styles.field}>
                    <span>Contraseña</span>
                    <input name="clave" type="password" required autoComplete="current-password" />
                  </label>
                  <button type="submit" className={styles.submit}>Entrar</button>
                </form>
              </div>
              <p className={styles.noSpam}>
                <a href={OLVIDO}>¿Has olvidado tu contraseña?</a> Escríbeme desde tu correo y te mando una nueva.
              </p>
              {pedido && (
                <p className={styles.noSpam}>
                  ¿Todavía no tienes cuenta? <a href={`/recurso/${pedido.slug}#formulario`}>Créala aquí</a>.
                </p>
              )}
            </div>
          </div>
        </section>
        <Pie hector oscuro />
      </main>
    );
  }

  let slugs: string[] = [];
  try {
    slugs = await recursosDeCuenta(cuenta.id);
  } catch (err) {
    console.error("[mis-recursos] no se pudieron leer sus recursos", err);
  }
  const mios = slugs.map((s) => getRecurso(s)).filter((x): x is Recurso => !!x);
  const recien = listo ? getRecurso(listo) : undefined;

  return (
    <main className={`${styles.page} ${styles.hector}`}>
      <section className={styles.hero}>
        <Cabecera hector oscuro />
        <div className={m.centro}>
          <div className={styles.cardMarco}>
            <h1 className={styles.cardTitle}>Hola, {cuenta.nombre.split(" ")[0]}</h1>
            <p className={styles.cardSub}>Estos son los recursos que has pedido. Descárgalos cuando quieras.</p>
            {recien?.archivo && mios.some((x) => x.slug === recien.slug) && <AutoDescarga href={recien.destino} />}
            <div className={m.lista}>
              {mios.length === 0 && <p className={m.vacio}>Todavía no has pedido ningún recurso con esta cuenta.</p>}
              {mios.map((x) => (
                <div key={x.slug} className={m.item}>
                  <div>
                    <div className={m.etiqueta}>{x.etiqueta}</div>
                    <div className={m.titulo}>{x.titulo}</div>
                  </div>
                  <a className={styles.submit} href={x.destino}>{x.cta}</a>
                </div>
              ))}
            </div>
            <form action={salir}>
              <button type="submit" className={m.salir}>Salir de mi cuenta</button>
            </form>
          </div>
        </div>
      </section>
      <Pie hector oscuro />
    </main>
  );
}
