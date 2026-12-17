import s from "./cinta.module.css";
import { TITULOS } from "./cifras";

// Cinta que pasa sola con los títulos reales de lo que hay dentro. Solo CSS:
// la lista va dos veces seguidas para que el bucle no tenga saltos.
export function Cinta({ claro = false }: { claro?: boolean }) {
  const fila = (oculta: boolean) => (
    <ul className={s.fila} aria-hidden={oculta || undefined}>
      {TITULOS.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
  return (
    <div className={`${s.cinta} ${claro ? s.claro : ""}`}>
      <div className={s.titulo}>Lo que hay dentro, entre otros</div>
      <div className={s.ventana}>
        <div className={s.pista}>
          {fila(false)}
          {fila(true)}
        </div>
      </div>
    </div>
  );
}
