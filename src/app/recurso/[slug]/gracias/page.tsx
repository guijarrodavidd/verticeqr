import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { CALENDLY_URL } from "@/lib/site";
import { esDeHector, getRecurso } from "@/lib/recursos";
import styles from "../../recurso.module.css";
import { Cabecera, Pie } from "../../Marca";
import { COOKIE_FILTRO, POR_TAREA } from "../../filtro";

type Props = { params: Promise<{ slug: string }> };

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function GraciasPage({ params }: Props) {
  const { slug } = await params;
  const recurso = getRecurso(slug);
  if (!recurso) notFound();

  // Sin la cookie del formulario no hay recurso.
  if ((await cookies()).get(`rec_${slug}`)?.value !== "1") redirect(`/recurso/${slug}#formulario`);

  const externo = recurso.destino.startsWith("http");
  const hector = esDeHector(recurso);

  // Lo que contestó en el filtro, para hablarle de su tarea y no en general.
  let filtro: { tarea?: string; horas?: string } = {};
  try {
    filtro = JSON.parse((await cookies()).get(COOKIE_FILTRO)?.value ?? "{}");
  } catch {}
  const suyo = hector && filtro.tarea ? POR_TAREA[filtro.tarea] : undefined;
  const horas = filtro.horas && filtro.horas !== "Menos de 2" ? filtro.horas.toLowerCase() : "";

  return (
    <main className={styles.page}>
      <section className={`${styles.hero} ${styles.heroShort}`}>
        <Cabecera centrada hector={hector} />
        <div className={styles.wrapNarrow}>
          <div className={styles.ok} aria-hidden="true">✓</div>
          <h1 className={styles.titleCenter}>Aquí lo tienes</h1>
          <p className={styles.subtitleCenter}>{recurso.titulo}</p>

          {recurso.destino ? (
            <a
              className={styles.deliver}
              href={recurso.destino}
              {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {recurso.cta} <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <p className={styles.subtitleCenter}>Te lo envío por email en las próximas horas.</p>
          )}
          <p className={styles.finalNote}>Guárdate esta página: el enlace sigue funcionando.</p>
        </div>
      </section>

      <section className={styles.final}>
        <div className={styles.wrapNarrow}>
          <div className={styles.eyebrow}>Siguiente paso</div>
          <h2 className={styles.finalTitle}>
            {suyo ? suyo.titulo : hector ? "¿Quieres aprender a montarlo con tu hotel?" : "¿Lo miramos con tu hotel delante?"}
          </h2>
          {suyo && <p className={styles.finalText}>{suyo.texto}</p>}
          <p className={styles.finalText}>
            {suyo
              ? `${horas ? `Me has dicho que se te van ${horas} horas a la semana. ` : ""}En 15 minutos vemos tu semana y te digo por dónde empezaría yo a automatizarlo y cómo aprender a hacerlo. Si veo que no te compensa, te lo digo también.`
              : hector
              ? "15 minutos: me cuentas tu semana y te digo qué montarías primero y cómo aprender a hacerlo. Si veo que no te compensa, te lo digo igual."
              : "15 minutos: me cuentas cómo pide hoy tu huésped y te digo qué se escapa y qué se tapa sin sumar personal. Si no veo nada, te lo digo igual."}
          </p>
          <a
            className={styles.finalCta}
            href={hector ? `${CALENDLY_URL}?utm_source=recurso&utm_campaign=${recurso.slug}` : CALENDLY_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {hector ? "Reservar mi llamada" : "Reservar mi diagnóstico"} <span aria-hidden="true">↗</span>
          </a>
          <p className={styles.finalNote}>Sin coste y sin compromiso.</p>
        </div>
      </section>
      <Pie hector={hector} />
    </main>
  );
}
