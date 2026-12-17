import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CALENDLY_HECTOR } from "@/lib/site";
import r from "../../recurso/recurso.module.css";
import styles from "../diagnostico.module.css";
import { Progreso } from "./Progreso";
import { Cabecera, Pie } from "../../recurso/Marca";

export const metadata: Metadata = { title: "Preparando tu diagnóstico — Héctor García", robots: { index: false, follow: false } };

// Página de resultado copiada de la de IPAP: barra de «preparando», la agenda
// metida en la página y quién está detrás. El vídeo de menos de 3 minutos entra
// cuando Héctor lo grabe (VIDEO_RESULTADO).
const VIDEO_RESULTADO = "";

export default async function Resultado() {
  let nombre = "";
  let email = "";
  try {
    const c = JSON.parse((await cookies()).get("diag")?.value ?? "{}");
    nombre = String(c.nombre ?? "");
    email = String(c.email ?? "");
  } catch {}
  const agenda = new URL(CALENDLY_HECTOR);
  agenda.searchParams.set("embed_type", "Inline");
  agenda.searchParams.set("embed_domain", "verticeqr.com");
  agenda.searchParams.set("hide_gdpr_banner", "1");
  agenda.searchParams.set("utm_source", "diagnostico");
  if (nombre) agenda.searchParams.set("name", nombre);
  if (email) agenda.searchParams.set("email", email);

  return (
    <main className={`${styles.page} ${r.hector}`}>
      <section className={styles.hero}>
        <Cabecera hector oscuro />
        <div className={styles.portada}>
          <Progreso />
          {VIDEO_RESULTADO ? (
            <>
              <h1 className={styles.titulo}>
                Mientras tanto, mira este vídeo de menos de 3 minutos donde te explico{" "}
                <span className={styles.tituloIrisLinea}>qué te falta para que Claude te quite horas de oficina cada semana</span>
              </h1>
              <video className={styles.video} src={VIDEO_RESULTADO} autoPlay muted playsInline controls />
            </>
          ) : (
            <h1 className={styles.titulo}>
              {nombre ? `${nombre.split(" ")[0]}, ya` : "Ya"} tengo tus respuestas.{" "}
              <span className={styles.tituloIrisLinea}>Te escribo por WhatsApp con tu diagnóstico.</span>
            </h1>
          )}
          <a className={styles.cta} href="#agenda">Quiero agendar mi sesión gratuita <span aria-hidden="true">→</span></a>
          <p className={styles.nota}>Sesión sin coste · Sin compromiso</p>
        </div>
      </section>

      <section className={styles.agendaSec} id="agenda">
        <div className={styles.portada}>
          <h2 className={styles.titulo2}>
            Agenda una llamada conmigo y <span className={styles.tituloIrisLinea}>vemos tu caso</span>
          </h2>
          <p className={styles.bajada}>
            Si encaja, te enseño cómo automatizarlo tú con tu hotel. Si no, te llevas claro por qué tarea empezar y
            cómo hacerla tú.
          </p>
          <div className={styles.filtro}><i aria-hidden="true" /> Esta sesión es para quien dirige un hotel o un grupo de hoteles</div>
        </div>
        <div className={styles.agenda}>
          <iframe src={agenda.toString()} title="Agenda tu sesión con Héctor García" loading="lazy" />
        </div>
      </section>

      <section className={styles.detras}>
        <div className={styles.portada}>
          <div className={styles.rotulo}>Quién está detrás</div>
          <h2 className={styles.titulo2}>
            ¿Quién está detrás de este <span className={styles.tituloIrisLinea}>sistema</span>?
          </h2>
          <p className={styles.bajada}>
            Soy Héctor García. Enseño a directores de hotel a crear sus propios agentes con Claude para quitarse de
            encima el trabajo de oficina que se repite cada semana. Con sus datos, sin programar y revisando ellos lo
            que sale.
          </p>
          <a className={styles.cta} href="#agenda">Agenda tu sesión <span aria-hidden="true">→</span></a>
          <p className={styles.nota}>Sesión sin coste · Sin compromiso</p>
        </div>
      </section>
      <Pie hector oscuro />
    </main>
  );
}
