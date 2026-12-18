"use client";

import { useEffect, useRef, useState } from "react";
import { PREGUNTAS } from "./preguntas";
import { avanceDiagnostico, enviarDiagnostico } from "./actions";
import styles from "./diagnostico.module.css";

const PREFIJOS: [string, string, string][] = [
  ["🇪🇸", "+34", "España"],
  ["🇲🇽", "+52", "México"],
  ["🇵🇹", "+351", "Portugal"],
  ["🇦🇷", "+54", "Argentina"],
  ["🇨🇴", "+57", "Colombia"],
  ["🇨🇱", "+56", "Chile"],
  ["🇵🇪", "+51", "Perú"],
  ["🇩🇴", "+1", "República Dominicana"],
  ["🇺🇸", "+1", "Estados Unidos"],
  ["🇦🇩", "+376", "Andorra"],
  ["🇵🇦", "+507", "Panamá"],
  ["🇨🇷", "+506", "Costa Rica"],
  ["🇪🇨", "+593", "Ecuador"],
  ["🇺🇾", "+598", "Uruguay"],
];

const ERRORES: Record<string, string> = {
  campos: "Rellena tu nombre, el email y el WhatsApp, y marca la casilla.",
  email: "El email no parece válido.",
  telefono: "El número de WhatsApp no parece válido.",
};

// Una pregunta por pantalla, con la barra arriba y el argumento debajo, como el de IPAP.
// Al final, nombre, email y WhatsApp. Las respuestas viajan en campos ocultos.
export function Cuestionario({ recurso, error }: { recurso?: string; error?: string }) {
  const total = PREGUNTAS.length;
  const [paso, setPaso] = useState(error ? total : 0);
  const [resp, setResp] = useState<Record<string, string>>({});
  const [libre, setLibre] = useState<Record<string, string>>({});

  // Apunta en el panel en qué pregunta va (solo si ya pidió un recurso), por si se queda a medias.
  const ultimoAviso = useRef(-1);
  useEffect(() => {
    if (ultimoAviso.current === paso) return;
    ultimoAviso.current = paso;
    avanceDiagnostico(paso, resp, libre, recurso).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso]);

  const p = PREGUNTAS[paso];
  const progreso = Math.round((Math.min(paso, total) / (total + 1)) * 100) + 6;
  const ultimaLibre = p?.libre ? p.opciones[p.opciones.length - 1] : undefined;
  const puedeSeguir = p && resp[p.id] && (resp[p.id] !== ultimaLibre || (libre[p.id] ?? "").trim());

  const siguiente = () => {
    setPaso((n) => n + 1);
    document.getElementById("cuestionario")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={styles.marco} id="cuestionario">
      <div className={styles.tarjeta}>
        <div className={styles.barra} aria-hidden="true">
          <span style={{ width: `${progreso}%` }} />
        </div>

        {p ? (
          <>
            <div className={styles.contador}>Pregunta {paso + 1} de {total}</div>
            <fieldset className={styles.pregunta}>
              <legend>{p.texto} *</legend>
              {p.opciones.map((o) => (
                <label key={o} className={`${styles.opcion} ${resp[p.id] === o ? styles.opcionOn : ""}`}>
                  <input
                    type="radio"
                    name={p.id}
                    value={o}
                    checked={resp[p.id] === o}
                    onChange={() => setResp({ ...resp, [p.id]: o })}
                  />
                  <span>{o}</span>
                </label>
              ))}
              {ultimaLibre && resp[p.id] === ultimaLibre && (
                <input
                  className={styles.libre}
                  autoFocus
                  placeholder="Cuéntamelo en una línea"
                  value={libre[p.id] ?? ""}
                  onChange={(e) => setLibre({ ...libre, [p.id]: e.target.value })}
                />
              )}
            </fieldset>

            <div className={styles.argumento}>
              <h3>{p.argumento.titulo}</h3>
              {p.argumento.parrafos.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {p.argumento.ejemplo && (
                <div className={styles.ejemplo}>
                  <div className={styles.ejemploEtiqueta}>{p.argumento.ejemplo.etiqueta}</div>
                  <ul>
                    {p.argumento.ejemplo.lineas.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <button type="button" className={styles.siguiente} disabled={!puedeSeguir} onClick={siguiente}>
              Siguiente <span aria-hidden="true">→</span>
            </button>
            {paso > 0 && (
              <button type="button" className={styles.atras} onClick={() => setPaso((n) => n - 1)}>
                ← Volver a la anterior
              </button>
            )}
          </>
        ) : (
          <form action={enviarDiagnostico} className={styles.form} id="datos">
            <div className={styles.contador}>Último paso</div>
            <h3 className={styles.datosTitulo}>¿Dónde te mando tu diagnóstico?</h3>
            {PREGUNTAS.map((q) => (
              <span key={q.id}>
                <input type="hidden" name={q.id} value={resp[q.id] ?? ""} />
                <input type="hidden" name={`${q.id}_libre`} value={libre[q.id] ?? ""} />
              </span>
            ))}
            {recurso && <input type="hidden" name="recurso" value={recurso} />}
            <input type="text" name="hp" tabIndex={-1} autoComplete="off" className={styles.honeypot} aria-hidden="true" />

            {error && ERRORES[error] && <div className={styles.error} role="alert">{ERRORES[error]}</div>}

            <label className={styles.campo}>
              <span>Nombre *</span>
              <input name="nombre" type="text" required autoComplete="name" placeholder="Tu nombre" />
            </label>
            <label className={styles.campo}>
              <span>Email *</span>
              <input name="email" type="email" required autoComplete="email" placeholder="tu@email.com" />
            </label>
            <div className={styles.campo}>
              <span>Número de WhatsApp *</span>
              <span className={styles.telefono}>
                <select name="prefijo" aria-label="Prefijo del país" defaultValue="+34">
                  {PREFIJOS.map(([bandera, prefijo, pais]) => (
                    <option key={pais} value={prefijo}>{`${bandera} ${prefijo}`}</option>
                  ))}
                </select>
                <input name="telefono" type="tel" required autoComplete="tel-national" placeholder="600 000 000" aria-label="Número de WhatsApp" />
              </span>
            </div>
            <label className={styles.check}>
              <input name="acepta" type="checkbox" required />
              <span>Acepto que Héctor García me contacte por teléfono, WhatsApp o email sobre este diagnóstico y sus servicios. Me doy de baja cuando quiera.</span>
            </label>
            <button type="submit" className={styles.siguiente}>Ver mi resultado</button>
            <button type="button" className={styles.atras} onClick={() => setPaso(total - 1)}>
              ← Volver a la anterior
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
