import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { esDeHector, getRecurso } from "@/lib/recursos";
import { recursoPedido } from "@/lib/cuentas";
import styles from "../../recurso.module.css";
import d from "../../../tu-diagnostico/diagnostico.module.css";
import { Cabecera, Pie } from "../../Marca";
import { Cifra } from "../../Cifra";
import { CIFRAS } from "../../cifras";
import { Cinta } from "../../Cinta";
import { AutoDescarga } from "../../AutoDescarga";

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = { title: "Tu recurso — Héctor García", robots: { index: false, follow: false } };

// Página de gracias copiada de la de IPAP (17-dic-2026). El recurso queda abajo del
// todo: arriba va el aviso de que llega al correo y la invitación al diagnóstico.
export default async function GraciasPage({ params }: Props) {
  const { slug } = await params;
  const recurso = getRecurso(slug);
  if (!recurso) notFound();

  // Sin la cookie del formulario no hay recurso.
  if (!recursoPedido(slug, (await cookies()).get(`rec_${slug}`)?.value)) redirect(`/recurso/${slug}#formulario`);

  const externo = recurso.destino.startsWith("http");
  const hector = esDeHector(recurso);
  const diagnostico = `/tu-diagnostico?recurso=${recurso.slug}`;

  return (
    <main className={`${styles.page} ${styles.hector} ${d.page}`}>
      <section className={d.hero}>
        <Cabecera centrada hector oscuro />
        <div className={d.portada}>
          {recurso.archivo ? (
            <div className={d.aviso}>
              <AutoDescarga href={recurso.destino} />
              ¡Listo! La guía se está descargando. Si no empieza sola,{" "}
              <a href={recurso.destino}>descárgala aquí</a>. Cuando quieras la vuelves a tener en{" "}
              <a href="/mis-recursos">Mis recursos</a> con tu correo y la contraseña de tu cuenta.
            </div>
          ) : (
            <div className={d.aviso}>
              ¡Tu recurso ya va de camino! Busca mi correo en tu bandeja principal y en Promociones. También lo tienes
              con acceso directo <a href="#tu-recurso">al final de esta página</a>.
            </div>
          )}
          <div className={d.rotulo}>Pero si quieres ayuda personalizada, sigue leyendo…</div>
          <h1 className={d.titulo}>
            Consigue un <span className={d.tituloIrisLinea}>diagnóstico gratuito y personalizado de tu semana en el hotel</span>,
            con el plan de qué dejarle a Claude primero… en pocos minutos
          </h1>
          <a className={d.cta} href={diagnostico}>Consigue tu diagnóstico gratuito <span aria-hidden="true">→</span></a>
          <p className={d.nota}>6 preguntas · Te lo mando por WhatsApp</p>
        </div>
      </section>

      <section className={d.ayuda}>
        <div className={d.portada}>
          <h2 className={d.titulo2}>Recibe ayuda real y personalizada, sacada del método que uso con los directores que acompaño</h2>
          <p className={d.bajada}>Me cuentas cómo es tu semana y te digo qué tarea dejarle a Claude primero y cómo.</p>
        </div>
        <div className={d.pasos}>
          <div className={d.paso}>
            <div className={d.pasoNum}>1</div>
            <div>
              <h3>Rellena el diagnóstico.</h3>
              <p>
                De aquí sale tu plan. Las preguntas recogen lo que de verdad importa: tu hotel, tu cargo, lo que más
                horas te quita y lo que ya has probado con la IA.
              </p>
              <p>Cuanto más contexto me des, mejor sale el diagnóstico.</p>
            </div>
          </div>
          <div className={d.paso}>
            <div className={d.pasoNum}>2</div>
            <div>
              <h3>Analizo tus respuestas.</h3>
              <p>Las cruzo con todo lo que he ido preparando y aprendiendo con directores de hotel:</p>
              <div className={d.cifras}>
                {CIFRAS.map((c) => (
                  <div key={c.titulo} className={d.cifra}>
                    <div className={d.cifraNum}><Cifra valor={c.valor} prefijo={c.prefijo} /></div>
                    <div className={d.cifraTitulo}>{c.titulo}</div>
                    <p>{c.texto}</p>
                  </div>
                ))}
              </div>
              <Cinta claro />
              <p>Es la misma base con la que trabajo con los directores que acompaño, aplicada a tu caso.</p>
            </div>
          </div>
          <div className={d.paso}>
            <div className={d.pasoNum}>3</div>
            <div>
              <h3>Recibes tu diagnóstico.</h3>
              <p>Te escribo por WhatsApp. Tu diagnóstico incluye:</p>
              <ul>
                <li>La tarea que dejaría primero a Claude en tu caso, y por qué esa.</li>
                <li>Cómo se pide, con el prompt por el que empezar.</li>
                <li>Y si encaja, una llamada para ver cómo automatizarlo tú con tu hotel.</li>
              </ul>
            </div>
          </div>
        </div>
        <a className={d.cta} href={diagnostico}>Consigue tu diagnóstico gratuito <span aria-hidden="true">→</span></a>
        <p className={d.nota}>Sin coste · Sin compromiso</p>

        <div className={d.tuRecurso} id="tu-recurso">
          <div className={d.tuRecursoEtiqueta}>El recurso que pediste hoy</div>
          <div className={d.tuRecursoTitulo}>{recurso.titulo}</div>
          <p>{recurso.archivo ? "También lo tienes en Mis recursos, con tu correo y tu contraseña." : "También lo tienes en tu correo."}</p>
          {recurso.destino ? (
            <a className={d.abrir} href={recurso.destino} {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {recurso.cta} <span aria-hidden="true">→</span>
            </a>
          ) : (
            <p>Te lo envío por email en las próximas horas.</p>
          )}
        </div>
      </section>
      <Pie hector oscuro />
    </main>
  );
}
