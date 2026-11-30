import type { Metadata } from "next";
import styles from "../../recurso/recurso.module.css";
import { Cabecera, Pie } from "../../recurso/Marca";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function GraciasPlazaPage() {
  return (
    <main className={styles.page}>
      <section className={`${styles.hero} ${styles.heroShort}`}>
        <Cabecera centrada hector />
        <div className={styles.wrapNarrow}>
          <div className={styles.ok} aria-hidden="true">✓</div>
          <h1 className={styles.titleCenter}>Solicitud recibida. Gracias.</h1>
          <p className={styles.subtitleCenter}>
            Leo tu caso yo. Si encaja en una de las 5 plazas, te escribo para verlo juntos en una llamada.
          </p>
        </div>
      </section>
      <Pie hector />
    </main>
  );
}
