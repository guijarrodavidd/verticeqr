import type { Metadata } from "next";
import Link from "next/link";
import r from "../recurso/recurso.module.css";
import styles from "./diagnostico.module.css";
import { Cuestionario } from "./Cuestionario";
import { Cabecera, Pie } from "../recurso/Marca";

export const metadata: Metadata = {
  metadataBase: new URL("https://verticeqr.com"),
  title: "Tu diagnóstico para directores de hotel — Héctor García",
  description: "Responde 6 preguntas sobre tu hotel y te mando por WhatsApp qué dejarle a Claude primero.",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ recurso?: string; error?: string }> };

// Diagnóstico copiado del de IPAP (17-dic-2026): promesa general arriba, 6 preguntas
// una por pantalla con su argumento debajo y, al final, nombre, email y WhatsApp.
export default async function Diagnostico({ searchParams }: Props) {
  const { recurso, error } = await searchParams;
  return (
    <main className={`${styles.page} ${r.hector}`}>
      <section className={styles.hero}>
        <Cabecera hector oscuro />
        <div className={styles.portada}>
          <div className={styles.rotulo}>Diagnóstico gratuito · 6 preguntas</div>
          <h1 className={styles.titulo}>
            Tu diagnóstico para que Claude te quite horas de oficina cada semana{" "}
            <span className={styles.subrayado}>sin saber programar</span>.
            <span className={styles.tituloIris}>Para directores de hotel</span>
          </h1>
          <p className={styles.bajada}>
            Responde <strong>6 preguntas</strong> sobre tu hotel y te mando por WhatsApp{" "}
            <strong className={styles.azul}>qué dejarle a Claude primero</strong>, según el punto en el que estás hoy.
          </p>
        </div>
        <Cuestionario recurso={recurso} error={error} />
      </section>
      <section className={styles.legal}>
        <p>
          Al dejar tus datos aceptas que Héctor García se ponga en contacto contigo por teléfono, WhatsApp o email con
          la información que has dejado. No vendo tus datos a nadie. Al enviar el formulario aceptas la{" "}
          <Link href="/privacidad">política de privacidad</Link> y los <Link href="/terminos">términos</Link>.
        </p>
        <p>Lo que ahorre cada director depende de su hotel y del tiempo que le dedique. Nada de esto garantiza un resultado concreto.</p>
      </section>
      <Pie hector oscuro />
    </main>
  );
}
