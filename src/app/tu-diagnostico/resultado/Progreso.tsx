"use client";

import { useEffect, useState } from "react";
import styles from "../diagnostico.module.css";

// La barra de arriba de la página de resultado: sube poco a poco hasta el 45 %
// mientras Héctor prepara el diagnóstico de verdad, como en la de IPAP.
export function Progreso() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setPct((p) => (p >= 45 ? 45 : p + 1)), 220);
    return () => clearInterval(t);
  }, []);
  return (
    <div className={styles.progreso} role="status">
      <div className={styles.progresoFila}>
        <span className={styles.progresoTitulo}><i aria-hidden="true" /> Preparando el diagnóstico para tu caso</span>
        <span className={styles.progresoEstado}>
          {pct < 25 ? "Leyendo tus respuestas" : "Revisando casos parecidos al tuyo"} <b>{pct} %</b>
        </span>
      </div>
      <div className={styles.barra} aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
