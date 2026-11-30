import type { Metadata } from "next";
import styles from "../recurso/recurso.module.css";
import q from "../recurso/hotel/hotel.module.css";
import { Cabecera, Pie } from "../recurso/Marca";
import { PREGUNTAS } from "./preguntas";
import { enviarSolicitud } from "./actions";

// Solicitud de plaza de la Implantación con Héctor. Se manda por privado a quien comenta AGENTES.
type Props = { searchParams: Promise<{ error?: string; hotel?: string; ciudad?: string }> };

const TITULO = "Solicita tu plaza";
const SUBTITULO = "Abro 5 plazas para aprender, conmigo y con los datos de tu hotel, a tener agentes de Claude que trabajan solos. Cuéntame tu caso y, si encaja, te escribo para verlo en una llamada.";

const ERRORES: Record<string, string> = {
  hotel: "Escribe el nombre del hotel.",
  ciudad: "Dime en qué ciudad está el hotel.",
  nombre: "Escribe tu nombre.",
  telefono: "Pon un teléfono válido, con el prefijo del país si no es de España.",
  campos: "Te falta alguna pregunta por contestar.",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://verticeqr.com"),
  title: `${TITULO} · Héctor García`,
  description: SUBTITULO,
  robots: { index: false, follow: false },
  openGraph: { title: TITULO, description: SUBTITULO, type: "website", siteName: "Héctor García" },
  twitter: { card: "summary_large_image", title: TITULO, description: SUBTITULO },
};

export default async function PlazaPage({ searchParams }: Props) {
  const { error, hotel = "", ciudad = "" } = await searchParams;
  const n0 = 2;

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <Cabecera hector />
        <div className={q.heroCopy}>
          <h1 className={styles.title}>{TITULO}</h1>
          <p className={styles.subtitle}>{SUBTITULO}</p>
        </div>
      </section>

      <section className={q.quiz} id="formulario">
        <form action={enviarSolicitud} className={q.form}>
          <input type="text" name="hp" tabIndex={-1} autoComplete="off" className={styles.honeypot} aria-hidden="true" />

          {error && ERRORES[error] && (
            <div className={styles.error} role="alert">{ERRORES[error]}</div>
          )}

          <fieldset className={q.q}>
            <legend>
              <div className={q.qHead}>
                <span className={q.qNum}>1</span>
                <label htmlFor="hotel" className={q.qText}>Nombre del hotel</label>
              </div>
            </legend>
            <input id="hotel" name="hotel" type="text" required defaultValue={hotel} className={q.text} placeholder="Nombre del hotel" autoComplete="organization" />
            <input id="ciudad" name="ciudad" type="text" required defaultValue={ciudad} className={q.text} placeholder="Ciudad del hotel (ej.: Valencia)" aria-label="Ciudad del hotel" autoComplete="address-level2" style={{ marginTop: 10 }} />
          </fieldset>

          {PREGUNTAS.map((p, i) => (
            <fieldset key={p.id} className={q.q}>
              <legend>
                <div className={q.qHead}>
                  <span className={q.qNum}>{i + n0}</span>
                  <span className={q.qText}>
                    {p.texto}
                    {p.ayuda && <span className={q.qHelp}>{p.ayuda}</span>}
                  </span>
                </div>
              </legend>
              <div className={q.opts}>
                {p.opciones.map((o, j) => (
                  <label key={o} className={q.opt}>
                    <input type={p.multiple ? "checkbox" : "radio"} name={p.id} value={o} required={!p.multiple && j === 0} />
                    <span>{o}</span>
                  </label>
                ))}
              </div>
              {p.otro && (
                <input name={`${p.id}_otro`} type="text" className={q.text} placeholder={p.otro} aria-label={p.otro} style={{ marginTop: 10 }} />
              )}
            </fieldset>
          ))}

          <fieldset className={q.q}>
            <legend>
              <div className={q.qHead}>
                <span className={q.qNum}>{PREGUNTAS.length + n0}</span>
                <label htmlFor="tareas" className={q.qText}>
                  ¿Algo más que tenga que saber de tu semana?
                  <span className={q.qHelp}>Opcional. Otras tareas que te comen tiempo y cuánto te lleva cada una. Por ejemplo: «el cuadrante, 3 horas a la semana; el informe para la propiedad, una tarde al mes».</span>
                </label>
              </div>
            </legend>
            <textarea id="tareas" name="tareas" rows={4} maxLength={3000} className={q.text} style={{ resize: "vertical", minHeight: 140 }} />
          </fieldset>

          <fieldset className={q.q}>
            <legend>
              <div className={q.qHead}>
                <span className={q.qNum}>{PREGUNTAS.length + n0 + 1}</span>
                <label htmlFor="nombre" className={q.qText}>
                  ¿Con quién hablamos?
                  <span className={q.qHelp}>Si tu solicitud encaja, te escribo para verla en una llamada.</span>
                </label>
              </div>
            </legend>
            <input id="nombre" name="nombre" type="text" required className={q.text} placeholder="Tu nombre" autoComplete="name" />
            <input id="telefono" name="telefono" type="tel" required minLength={9} pattern="[+0-9 ()\-]{9,}" className={q.text} placeholder="Teléfono o WhatsApp" aria-label="Teléfono o WhatsApp" autoComplete="tel" inputMode="tel" style={{ marginTop: 10 }} />
            <input id="email" name="email" type="email" className={q.text} placeholder="Email (opcional)" aria-label="Email (opcional)" autoComplete="email" style={{ marginTop: 10 }} />
          </fieldset>

          <button type="submit" className={q.submit}>Enviar mi solicitud →</button>
          <p className={q.note}>Leo cada solicitud yo. Entran las 5 más cualificadas.</p>
        </form>
      </section>
      <Pie hector />
    </main>
  );
}
