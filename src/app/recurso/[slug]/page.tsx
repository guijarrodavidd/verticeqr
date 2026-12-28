import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { esDeHector, getRecurso, normalizarSlug, RECURSOS } from "@/lib/recursos";
import { pedirRecurso } from "./actions";
import styles from "../recurso.module.css";
import { Cabecera, Pie } from "../Marca";
import { Cifra } from "../Cifra";
import { CIFRAS, RECURSOS_TOTAL } from "../cifras";
import { Cinta } from "../Cinta";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
};

// Prefijos del formulario: España primero, luego los países donde hay directores que piden recursos.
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
  campos: "Rellena tu nombre, el email y el teléfono, y marca la casilla.",
  email: "El email no parece válido.",
  telefono: "El teléfono no parece válido.",
  clave: "Elige una contraseña de 8 caracteres o más.",
};

export function generateStaticParams() {
  return RECURSOS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const recurso = getRecurso(normalizarSlug((await params).slug));
  const marca = esDeHector(recurso) ? "Héctor García" : "Vértice";
  const title = recurso ? `${recurso.titulo} — ${marca}` : `Recurso — ${marca}`;
  return {
    metadataBase: new URL("https://verticeqr.com"),
    title,
    description: recurso?.subtitulo,
    robots: { index: false, follow: false },
    // La imagen la genera opengraph-image.tsx: es la portada que sale al
    // pegar el enlace en LinkedIn, WhatsApp o un email.
    openGraph: { title, description: recurso?.subtitulo, type: "website", siteName: marca },
    twitter: { card: "summary_large_image", title, description: recurso?.subtitulo },
  };
}

export default async function RecursoPage({ params, searchParams }: Props) {
  const { slug } = await params;
  // «/recurso/GM» o «/recurso/hotel.» llevan a su página en vez de a un error.
  const limpio = normalizarSlug(slug);
  if (limpio !== slug && (getRecurso(limpio) || limpio === "hotel")) redirect(`/recurso/${limpio}`);
  const recurso = getRecurso(slug);
  if (!recurso) notFound();
  const { error } = await searchParams;
  const hector = esDeHector(recurso);
  // Lo que se enseña en la caja «Vas a descargar»: el número del recurso y
  // cuántos hay, contando solo los de su misma marca (los de Héctor o los de
  // Vértice). Salen de RECURSOS, así que suben solos al añadir uno.
  const mismos = RECURSOS.filter((r) => esDeHector(r) === hector);
  const numero = mismos.findIndex((r) => r.slug === recurso.slug) + 1;
  const total = mismos.length;

  return (
    <main className={`${styles.page} ${hector ? styles.hector : ""}`}>
      <section className={styles.hero}>
        <Cabecera hector={hector} oscuro={hector} />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>

            <div className={styles.badge}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <div>
                <div className={styles.badgeTitle}>Recurso estratégico</div>
                <div className={styles.badgeSub}>
                  {hector ? "Extracto del programa de Héctor García" : "Extracto del Método Fricción 0"}
                </div>
              </div>
            </div>

            <h1 className={styles.title}>
              Descarga gratis
              <span className={styles.titleIris}>{recurso.titulo}</span>
            </h1>
            <p className={styles.subtitle}>{recurso.subtitulo}</p>
          </div>

          {/* Como en la landing de Martín: en el móvil el formulario sale justo después del titular, y esto debajo. */}
          <div className={styles.heroResto}>
            <div className={styles.vas}>
              <div className={styles.vasLabel}>Vas a descargar el recurso nº {numero}</div>
              <div className={styles.vasGrid}>
                <div className={styles.vasOn}>
                  <span className={styles.libro} aria-hidden="true">
                    <svg width="44" height="54" viewBox="0 0 44 54" fill="none">
                      <rect x="6" y="1" width="37" height="52" rx="6" fill="currentColor" />
                      <path d="M14 15h20M14 22h20M14 29h14" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
                      {[8, 17, 26, 35, 44].map((y) => (
                        <path key={y} d={`M1 ${y}h9`} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                      ))}
                    </svg>
                    <span className={styles.libroNum}>{numero}</span>
                  </span>
                  <div>
                    <div className={styles.vasTag}>Disponible para ti</div>
                    <div className={styles.vasTitulo}>{recurso.titulo}</div>
                  </div>
                </div>
                <div className={styles.vasOff}>
                  <span className={styles.candado} aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <rect x="4" y="10" width="16" height="11" rx="2.5" fill="currentColor" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                  </span>
                  <div>
                    <div className={styles.vasTag}>Sin desbloquear</div>
                    {hector ? (
                      <>
                        <div className={styles.vasCifra}><Cifra valor={RECURSOS_TOTAL} prefijo="+" /></div>
                        <div className={styles.vasTag}>recursos para directores</div>
                      </>
                    ) : (
                      <div className={styles.vasCifra}>{total - 1} recursos</div>
                    )}
                  </div>
                </div>
              </div>
              {recurso.incluye && (
                <>
                  <div className={styles.vasTrae}>Lo que te llevas</div>
                  <ul className={styles.incluye}>
                    {recurso.incluye.map((linea) => (
                      <li key={linea}>{linea}</li>
                    ))}
                  </ul>
                </>
              )}
              <p className={styles.vasTexto}>
                {hector ? (
                  <>Estás accediendo a una parte de los <strong>más de {RECURSOS_TOTAL} recursos</strong> que he preparado para directores de hotel, cada uno con un ejemplo ya hecho para copiarlo con tus datos.</>
                ) : (
                  <>Estás accediendo a uno de los <strong>{total} recursos</strong> que Vértice prepara para directores de hotel.</>
                )}
              </p>
            </div>

            <p className={styles.confidencial}>
              Este material forma parte de un sistema más amplio, el que uso con los directores que acompaño. Por eso
              se entrega solo a quien lo pide con sus datos, para usarlo dentro de su hotel. Te pido que no lo copies
              ni lo pases fuera.
            </p>
          </div>

          <div className={styles.cardCol}>
            <div className={styles.cardMarco} id="formulario">
              <h2 className={styles.cardTitle}>{recurso.cuenta ? "Crea tu cuenta y descárgalo" : "Recibe el recurso ahora"}</h2>
              <p className={styles.cardSub}>
                {recurso.cuenta
                  ? "La descarga empieza en la página siguiente. Con tu correo y tu contraseña lo vuelves a tener cuando quieras en Mis recursos."
                  : "Te lo enviamos a tu correo y lo tienes al momento en la página siguiente."}
              </p>

              <div className={styles.card}>
              <form action={pedirRecurso} className={styles.form}>
                <input type="hidden" name="slug" value={recurso.slug} />
                <input type="text" name="hp" tabIndex={-1} autoComplete="off" className={styles.honeypot} aria-hidden="true" />

                {error && ERRORES[error] && (
                  <div className={styles.error} role="alert">{ERRORES[error]}</div>
                )}

                <label className={styles.field}>
                  <span>Nombre y apellido *</span>
                  <input name="nombre" type="text" required autoComplete="name" placeholder="Nombre completo" />
                </label>
                <label className={styles.field}>
                  <span>Email *</span>
                  <span className={styles.inputIcon}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
                      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <input name="email" type="email" required autoComplete="email" placeholder="ejemplo@email.com" />
                  </span>
                </label>
                <div className={styles.field}>
                  <span>Teléfono *</span>
                  <span className={styles.telefono}>
                    <select name="prefijo" aria-label="Prefijo del país" defaultValue="+34">
                      {PREFIJOS.map(([bandera, prefijo, pais]) => (
                        <option key={pais} value={prefijo}>{`${bandera} ${prefijo}`}</option>
                      ))}
                    </select>
                    <input name="telefono" type="tel" required autoComplete="tel-national" placeholder="600 000 000" pattern="[+0-9 ()-]{6,}" aria-label="Teléfono" />
                  </span>
                </div>

                {recurso.cuenta && (
                  <label className={styles.field}>
                    <span>Crea tu contraseña *</span>
                    <input
                      name="clave"
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="8 caracteres o más"
                    />
                  </label>
                )}

                <label className={styles.check}>
                  <input name="acepta" type="checkbox" required />
                  <span>
                    {hector
                      ? "Acepto que Héctor me contacte para enviarme el recurso que pido y sus correos. Me doy de baja cuando quiera."
                      : "Acepto que Vértice me contacte para enviarme el recurso que pido y sus correos. Me doy de baja cuando quiera."}
                  </span>
                </label>

                <button type="submit" className={styles.submit}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="4" y="10" width="16" height="11" rx="2.5" fill="currentColor" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                  {recurso.cuenta ? "Crear mi cuenta y descargar" : "Obtener recurso"}
                </button>
              </form>
              </div>
              {recurso.cuenta && (
                <p className={styles.noSpam}>
                  ¿Ya tienes cuenta? <a href={`/mis-recursos?r=${recurso.slug}`}>Entra en Mis recursos</a> con tu correo y tu contraseña.
                </p>
              )}
              <p className={styles.noSpam}>Nada de spam. Puedes darte de baja en cualquier momento.</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.dark}>
        <div className={styles.wrap}>
          <div className={styles.eyebrow}>Quién está detrás de este sistema</div>
          {hector ? (
            <>
              <p className={styles.lead}>
                «{recurso.titulo}» es un extracto del sistema que uso con los directores de hotel que acompaño, para
                que Claude les haga el trabajo de oficina que hoy se les come la semana, sea el que sea en cada hotel.
              </p>
              <div className={styles.cifras}>
                {CIFRAS.map((c) => (
                  <div key={c.titulo} className={styles.cifra}>
                    <div className={styles.cifraNum}><Cifra valor={c.valor} prefijo={c.prefijo} /></div>
                    <div className={styles.cifraTitulo}>{c.titulo}</div>
                    <p>{c.texto}</p>
                  </div>
                ))}
              </div>
              <Cinta claro />
              <div className={styles.pilares}>
                <div>
                  <div className={styles.pilarTitle}>Con tus datos</div>
                  <p>Trabajas con los informes que ya sacas del programa de recepción y de la caja. Nada de datos de huéspedes.</p>
                </div>
                <div>
                  <div className={styles.pilarTitle}>Agentes tuyos</div>
                  <p>Cada rutina acaba siendo un agente tuyo, que lanzas cuando toca y revisas antes de mandar nada.</p>
                </div>
                <div>
                  <div className={styles.pilarTitle}>Sin programar</div>
                  <p>Si sabes escribir un correo, sabes pedirle las cosas a Claude. El resto se aprende con tu hotel delante.</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className={styles.lead}>
                «{recurso.titulo}» sale del Método Fricción 0, el sistema con el que Vértice ayuda a directores de
                hotel a sacar más de lo que el huésped gasta dentro, sin sumar una persona a la plantilla.
              </p>
              <div className={styles.pilares}>
                <div>
                  <div className={styles.pilarTitle}>Métricas Claras</div>
                  <p>Ves lo que el huésped quiso comprar y no pudo. Ese dato no está en tu PMS ni en tu TPV.</p>
                </div>
                <div>
                  <div className={styles.pilarTitle}>Motor de Venta</div>
                  <p>Cada cosa que ofrece el hotel le llega al huésped justo cuando la está pensando, en su móvil.</p>
                </div>
                <div>
                  <div className={styles.pilarTitle}>Escala sin Fricción</div>
                  <p>Lo montamos nosotros. Tu equipo no suma tareas y tú no tocas nada.</p>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Como en la de IPAP: abajo no se manda a la llamada, se vuelve al formulario. La llamada va en la página de gracias. */}
      <section className={styles.final}>
        <div className={styles.wrapNarrow}>
          <div className={styles.eyebrow}>Y esto es solo una pieza</div>
          <h2 className={styles.finalTitle}>Empieza por este recurso</h2>
          <p className={styles.finalText}>
            Déjanos tus datos y en la página siguiente tienes «{recurso.titulo}» al momento.
          </p>
          <a className={styles.finalCta} href="#formulario">
            Quiero mi recurso <span aria-hidden="true">↑</span>
          </a>
          <p className={styles.finalNote}>Es gratis y lo tienes al momento.</p>
        </div>
      </section>
      <Pie hector={hector} oscuro={hector} />
    </main>
  );
}
