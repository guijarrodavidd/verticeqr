// Estructura del programa Director con Claude (aparte de Vértice).
// Cada módulo se abre a los `abre` días del alta del alumno. La semana 1 va
// día a día, como en la web: el día del alta la auditoría, al día siguiente el
// día 1 (la radiografía), luego cómo pedirle las cosas…, y desde la semana 2 se
// abre por semanas. El alumno solo ve lo que ya está abierto y listo: lo que aún no
// toca o está sin hacer no sale en ningún sitio, ni como «en preparación».

import { MODULOS_IMPLANTACION } from "./programa-implantacion";
import { VIDEOS_21 } from "./videos-programa";

export type Plan = "director" | "hotel" | "implantacion";

export type Leccion = {
  slug: string;
  numero?: number; // el día del programa (1 a 21)
  titulo: string;
  resumen: string;
  video?: string; // enlace de Loom o vídeo propio (.mp4 alojado en la web)
  portada?: string; // imagen previa del vídeo propio
  capitulos?: { t: number; titulo: string }[]; // segundo de inicio y título
  listo: boolean;
  // Días desde el alta en que se abre, dentro de su módulo (si no, con el módulo).
  abre?: number;
  // "auditoria": el punto de partida, que se marca solo al enviarlo.
  // "documento": el documento de trabajo con el que acaba cada semana.
  tipo?: "auditoria" | "documento";
};

export type Modulo = {
  id: string;
  titulo: string;
  subtitulo: string;
  abre: number;
  soloPlan?: Plan;
  compacto?: boolean; // la biblioteca: lecciones cortas, en rejilla
  // No se enseña bloqueado en la portada: aparece el día que se abre y con algo
  // listo dentro. Para el bloque del plan Hotel, que bloqueado parecía un gancho
  // para venderle más (Héctor, 17-nov-2026).
  soloAbierto?: boolean;
  lecciones: Leccion[];
};

export type Recurso = {
  titulo: string;
  semana: string;
  abre: number;
  archivo?: string; // clave de DESCARGAS; sin archivo, «En preparación»
};

const documento = (semana: number): Leccion => ({
  slug: `documento-${semana}`,
  titulo: "Revisión de la semana",
  resumen: `El documento de trabajo de la semana ${semana}: lo que has dejado funcionando y las horas que te devuelve.`,
  listo: false,
  tipo: "documento",
});

const dia = (numero: number, titulo: string, resumen: string, listo = false): Leccion => ({
  slug: `dia-${String(numero).padStart(2, "0")}`,
  numero,
  titulo,
  resumen,
  listo,
});

const MODULOS_21: Modulo[] = [
  {
    id: "biblioteca",
    titulo: "Biblioteca de Claude",
    subtitulo: "Lo básico de Claude, explicado para el día a día de un hotel. Vídeos de uno a tres minutos.",
    abre: 0,
    compacto: true,
    lecciones: [
      { slug: "b-cuenta", titulo: "Tu cuenta, en el ordenador y en el móvil", resumen: "La misma conversación te sigue de la oficina a la ronda por el hotel.", listo: false },
      { slug: "b-plan", titulo: "Qué plan de Claude te sale a cuenta", resumen: "Gratis, Pro o el de empresa, y cuándo compensa pagar con lo que usa un director.", listo: false },
      { slug: "b-datos", titulo: "Lo que puedes pegarle y lo que nunca", resumen: "Totales sí, nombres de huéspedes y nóminas no. La regla que firma tu equipo.", listo: false },
      { slug: "b-chat", titulo: "Reintentar y editar cuando no te convence", resumen: "Tres versiones de un correo en un minuto y te quedas con lo mejor de cada una.", listo: false },
      { slug: "b-archivos", titulo: "Subirle un Excel y que te lo explique", resumen: "El informe del programa de reservas, la carta en PDF o la foto de la pizarra de cocina.", listo: false },
      { slug: "b-artefactos", titulo: "Documentos que se quedan: los artefactos", resumen: "El cuadrante o el informe en una ventana aparte que copias, editas y descargas.", listo: false },
      { slug: "b-descargar", titulo: "Sacarlo a Word, Excel o PDF", resumen: "Lo que te prepara Claude, listo para mandar a la propiedad sin rehacerlo.", listo: false },
      { slug: "b-proyecto", titulo: "Proyectos: que Claude se sepa tu hotel", resumen: "Subes la ficha una vez y deja de contestarte como si fuera un hotel cualquiera.", listo: false },
      { slug: "b-instrucciones", titulo: "Las instrucciones del proyecto, tu manual de estilo", resumen: "De usted o de tú, tu firma y lo que nunca debe prometer a un huésped.", listo: false },
      { slug: "b-estilo", titulo: "Que escriba como tú", resumen: "Le enseñas dos correos tuyos y los siguientes salen con tu tono.", listo: false },
      { slug: "b-voz", titulo: "Dictar en la ronda", resumen: "Hablas mientras recorres el hotel y te devuelve las tareas por departamento.", listo: false },
      { slug: "b-web", titulo: "Que busque en internet por ti", resumen: "Preparar la reunión con un proveedor o ver qué cobra la competencia por la salida tardía.", listo: false },
      { slug: "b-buscar", titulo: "Encontrar lo que hablaste hace un mes", resumen: "Buscar en tus chats y en tus proyectos sin volver a empezar.", listo: false },
      { slug: "b-corregir", titulo: "Cuando se equivoca: cómo corregirle", resumen: "Se le corrige como a alguien del equipo, y qué hacer si te da una cifra que no cuadra.", listo: false },
      { slug: "b-conectar", titulo: "Conectar Claude con tu Google o tu Microsoft", resumen: "Que lea tu correo y tus carpetas sin que le pegues nada.", listo: false },
      { slug: "b-programar", titulo: "Tareas que se hacen solas", resumen: "El resumen del lunes te llega sin pedirlo.", listo: false },
    ],
  },
  {
    id: "semana-1",
    titulo: "Semana 1 · Tu punto de partida",
    subtitulo: "Del nivel 1 al 3",
    abre: 0,
    // Día a día, como en la web: la auditoría va antes del día 1, y cada día
    // se abre el suyo y solo si ya tiene vídeo (Héctor, 30-nov-2026).
    lecciones: [
      {
        slug: "auditoria",
        titulo: "Tu auditoría",
        resumen: "Antes del día 1. Me cuentas tu semana y lo que buscas, y con ella te doy mis sugerencias para tu hotel.",
        listo: true,
        tipo: "auditoria",
        abre: 0,
      },
      {
        slug: "fundamentos",
        numero: 1,
        titulo: "La radiografía de tu despacho",
        resumen: "Sabes cuántas horas te comen los turnos y los informes, y por dónde empiezas.",
        listo: true,
        abre: 1,
      },
      { ...dia(2, "Cómo pedirle las cosas", "Le pides las cosas para que la respuesta salga bien a la primera.", true), abre: 2 },
      { ...dia(3, "La ficha de tu hotel", "Claude conoce tu hotel y cómo trabajas.", true), abre: 3 },
      { ...dia(4, "Tu primer agente", "Tu hotel queda dentro de un proyecto y creas tu primer agente."), abre: 4 },
      { ...dia(5, "Claude en el bolsillo", "Dictas los partes desde el móvil mientras haces la ronda."), abre: 5 },
      { ...documento(1), abre: 5 },
    ],
  },
  {
    id: "semana-2",
    titulo: "Semana 2 · Los turnos",
    subtitulo: "Nivel 4",
    abre: 7,
    lecciones: [
      dia(6, "Las reglas de tu equipo", "Contratos, horas, libranzas y mínimos por ocupación quedan en una ficha."),
      dia(7, "El cuadrante de la semana", "El cuadrante sale de la ocupación prevista y de tus reglas."),
      dia(8, "Cuando alguien falla", "Le dices quién falta y te propone el cambio y el mensaje para el equipo."),
      dia(9, "Vacaciones y temporada alta", "El cuadrante del mes cuadra con las vacaciones y los picos."),
      dia(10, "Revisarlo y publicarlo", "Compruebas horas y descansos y lo cuelgas para tu equipo."),
      documento(2),
    ],
  },
  {
    id: "semana-3",
    titulo: "Semana 3 · Los informes",
    subtitulo: "Nivel 5",
    abre: 14,
    lecciones: [
      dia(11, "Los informes que haces hoy", "Tienes el mapa de lo que haces cada día, cada semana y cada mes."),
      dia(12, "El parte de tus jefes", "Tus jefes mandan el parte con un formulario, todos con el mismo formato."),
      dia(13, "El cierre de mes", "Subes los totales y Claude te marca lo que no cuadra."),
      dia(14, "El informe para los dueños", "El informe queda en una página, con tu firma."),
      dia(15, "Lo real contra el presupuesto", "Cada desviación sale con su explicación."),
      documento(3),
    ],
  },
  {
    id: "semana-4",
    titulo: "Semana 4 · Tu agente, a prueba",
    subtitulo: "Nivel 6",
    abre: 21,
    lecciones: [
      dia(16, "Tu agente, con tu semana real", "Lo pruebas con los casos de esta semana y ves dónde falla."),
      dia(17, "Las reglas que lo hacen fiable", "Le enseñas lo que nunca debe hacer y deja de equivocarse en lo mismo."),
      dia(18, "Tu segundo agente, tú solo", "Eliges otra tarea y la montas de principio a fin sin mirar la lección."),
      dia(19, "Las horas que te devuelve", "Mides lo que tardabas antes y lo que tardas ahora, tarea por tarea."),
      dia(20, "Enseñárselo a la propiedad", "Lo presentas en una página, con las horas ganadas y lo que viene después."),
      documento(4),
    ],
  },
  {
    id: "final",
    titulo: "Día 21 · Método Fricción 0",
    subtitulo: "Tu agente, de principio a fin",
    abre: 28,
    lecciones: [
      dia(21, "El mapa de tu sistema", "Conviertes cualquier tarea de tu hotel en tu propio agente y ves todo lo que tu hotel puede tener funcionando solo."),
    ],
  },
  {
    id: "avanzado",
    titulo: "Avanzado · Tu equipo con Claude",
    subtitulo: "Para ti, tu número dos y tus jefes de departamento",
    abre: 14,
    soloPlan: "hotel",
    soloAbierto: true,
    lecciones: [
      { slug: "a-jefes", titulo: "Cada jefe con Claude en su área", resumen: "De recepción a mantenimiento, cada uno con su asistente.", listo: false },
      { slug: "a-parte", titulo: "El parte semanal de cada departamento", resumen: "Todos con el mismo formato, y tu asistente del cierre los junta.", listo: false },
      { slug: "a-cuadrante", titulo: "El cuadrante de cada departamento", resumen: "Cada jefe rehace el suyo sin pasar por ti.", listo: false },
      { slug: "a-manuales", titulo: "Los manuales para el que entra nuevo", resumen: "Los escribe quien sabe hacer el trabajo.", listo: false },
      { slug: "a-politica", titulo: "La política de IA del hotel", resumen: "Todo el equipo firma la misma.", listo: false },
    ],
  },
];

// Los 21 días y, aparte, la mentoría (solo para el plan Implantación).
// Vídeos que valen para los dos programas (Héctor, 30-nov-2026): se graban una
// vez, se publican en la lección de la mentoría con publicar_video.py y abren
// también la de los 21 días. Cada clase mantiene su propio texto.
export const COMPARTIDOS: Record<string, string> = {
  "dia-03": "m-1-10", // La ficha de tu hotel
  "dia-19": "m-6-9", // Las horas que te devuelve / Lo que gasta y lo que devuelve
  "dia-21": "m-7-5", // El mapa de tu sistema
};

const LECCIONES_MENTORIA = new Map(MODULOS_IMPLANTACION.flatMap((m) => m.lecciones.map((l) => [l.slug, l] as const)));

function conCompartido(l: Leccion): Leccion {
  const propio = VIDEOS_21[l.slug];
  if (propio && !l.video) return { ...l, ...propio };
  const par = COMPARTIDOS[l.slug] ? LECCIONES_MENTORIA.get(COMPARTIDOS[l.slug]) : undefined;
  if (l.video || !par?.video) return l;
  return { ...l, video: par.video, portada: par.portada, capitulos: par.capitulos };
}

export const MODULOS: Modulo[] = [
  ...MODULOS_21.map((m) => ({ ...m, lecciones: m.lecciones.map(conCompartido) })),
  ...MODULOS_IMPLANTACION,
];

export const RECURSOS: Recurso[] = [
  { titulo: "Plantilla de la ficha del hotel (Word)", semana: "Semana 1", abre: 2, archivo: "ficha-del-hotel" },
  { titulo: "Ficha del Hotel Brisalta rellena, de ejemplo (Word)", semana: "Semana 1", abre: 2, archivo: "ficha-brisalta" },
  { titulo: "6 asistentes por departamento", semana: "Semana 1", abre: 2 },
  { titulo: "Plantilla del cuadrante", semana: "Semana 2", abre: 7 },
  { titulo: "Plantillas del informe del mes y de la presentación para los dueños", semana: "Semana 3", abre: 14 },
  { titulo: "El Excel del presupuesto del año que viene", semana: "Semana 3", abre: 14 },
  { titulo: "Plantilla de propuestas para grupos y eventos", semana: "Semana 3", abre: 14 },
  { titulo: "La política de IA del hotel", semana: "Semana 4", abre: 21 },
  { titulo: "El Método Fricción 0 en una página", semana: "Día 21", abre: 28 },
];

// Los archivos viven en privado/programa/ (fuera de public/): solo se
// descargan con sesión de alumno y con su semana abierta.
export const DESCARGAS: Record<string, { fichero: string; nombre: string }> = {
  "ficha-del-hotel": { fichero: "ficha-del-hotel.docx", nombre: "Ficha del hotel.docx" },
  "ficha-brisalta": { fichero: "ficha-hotel-brisalta.docx", nombre: "Ficha del Hotel Brisalta.docx" },
};

export const TOTAL_DIAS = 21;

// ---------- Fechas ----------

// Hoy en España, como "AAAA-MM-DD".
export function hoyMadrid(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
}

export function sumarDias(fecha: string, dias: number): string {
  const d = new Date(`${fecha}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function fechaLarga(fecha: string): string {
  return new Intl.DateTimeFormat("es-ES", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(
    new Date(`${fecha}T00:00:00Z`),
  ).replace(",", "");
}

// "20 nov", para las casillas del planning.
export function fechaCorta(fecha: string): string {
  return new Intl.DateTimeFormat("es-ES", { timeZone: "UTC", day: "numeric", month: "short" })
    .format(new Date(`${fecha}T00:00:00Z`))
    .replace(".", "");
}

export function fechaApertura(alta: string, abre: number): string {
  return sumarDias(alta, abre);
}

// Cada día nuevo se abre a las 8:00, hora de Madrid. Lo del día del alta (la
// auditoría) está abierto desde que entra (Héctor, 30-nov-2026).
export const HORA_APERTURA = 8;

function horaMadrid(): number {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "numeric", hourCycle: "h23" }).format(new Date()));
}

export function estaAbierto(alta: string, abre: number, hoy = hoyMadrid()): boolean {
  const fecha = fechaApertura(alta, abre);
  if (abre <= 0 || hoy !== fecha) return hoy >= fecha;
  // Es el día en que se abre: solo a partir de las 8. Si «hoy» no es el día real
  // (una simulación), se da por abierto.
  return hoy !== hoyMadrid() || horaMadrid() >= HORA_APERTURA;
}

export function puedeVer(modulo: Modulo, plan: Plan): boolean {
  // La mentoría ve su recorrido y la biblioteca de los 21 días; los 21 días no ven la mentoría.
  if (plan === "implantacion") return modulo.soloPlan === "implantacion" || modulo.id === "biblioteca";
  return !modulo.soloPlan || modulo.soloPlan === plan;
}

export function buscarLeccion(slug: string): { modulo: Modulo; leccion: Leccion; indice: number } | null {
  for (const modulo of MODULOS) {
    const indice = modulo.lecciones.findIndex((l) => l.slug === slug);
    if (indice >= 0) return { modulo, leccion: modulo.lecciones[indice], indice };
  }
  return null;
}

// Lo que ve el alumno: su auditoría y las clases que ya tienen su vídeo grabado.
// Una clase sin vídeo sale bloqueada, igual que las que aún no tocan, para que
// no se vea vacía (Héctor, 23-nov-2026). Se abre sola al ponerle su Loom.
export const leccionVisible = (l: Leccion) => l.tipo === "auditoria" || (l.listo && !!l.video);

// El día en que se abre una lección: el de su módulo o, si lleva el suyo, ese.
export const abreLeccion = (modulo: Modulo, l: Leccion) => Math.max(modulo.abre, l.abre ?? 0);

// Lo que el alumno puede abrir hoy: ya le toca y está grabada.
export function leccionAbierta(modulo: Modulo, l: Leccion, alta: string, hoy = hoyMadrid()): boolean {
  return leccionVisible(l) && estaAbierto(alta, abreLeccion(modulo, l), hoy);
}

export function moduloVisible(modulo: Modulo, alta: string, plan: Plan, hoy = hoyMadrid()): boolean {
  return (
    puedeVer(modulo, plan) &&
    estaAbierto(alta, modulo.abre, hoy) &&
    modulo.lecciones.some((l) => leccionAbierta(modulo, l, alta, hoy))
  );
}

// Los módulos del recorrido, en orden (la biblioteca va aparte).
export const RECORRIDO = MODULOS.filter((m) => !m.compacto);

// Las lecciones que el alumno tiene abiertas hoy, en orden de lectura, para la
// portada y para «anterior» y «siguiente».
export function leccionesAbiertas(alta: string, plan: Plan, hoy = hoyMadrid()): { modulo: Modulo; leccion: Leccion }[] {
  return RECORRIDO.filter((m) => moduloVisible(m, alta, plan, hoy)).flatMap((modulo) =>
    modulo.lecciones.filter((l) => leccionAbierta(modulo, l, alta, hoy)).map((leccion) => ({ modulo, leccion })),
  );
}

// Si el alumno tiene ya alguna clase abierta, aparte de la auditoría. Sin
// clases, tampoco se enseñan los recursos.
export function hayClases(alta: string, plan: Plan, hoy = hoyMadrid()): boolean {
  return leccionesAbiertas(alta, plan, hoy).some((x) => x.leccion.tipo !== "auditoria");
}

// El siguiente módulo que se abrirá con algo listo dentro, para avisar de cuándo.
export function proximoModulo(alta: string, plan: Plan, hoy = hoyMadrid()): Modulo | undefined {
  // Lo siguiente que se abre: un módulo entero o, en la semana 1, el día siguiente.
  const candidatos: Modulo[] = [];
  for (const m of RECORRIDO) {
    if (!puedeVer(m, plan)) continue;
    for (const l of m.lecciones.filter(leccionVisible)) {
      const abre = abreLeccion(m, l);
      if (estaAbierto(alta, abre, hoy)) continue;
      const titulo = l.abre !== undefined ? `${m.titulo.split(" · ")[0]} · ${l.titulo}` : m.titulo;
      candidatos.push({ ...m, abre, titulo });
    }
  }
  return candidatos.sort((a, b) => a.abre - b.abre)[0];
}

// En qué día del programa va el alumno (el de su alta es el día 1).
export function diaDelPrograma(alta: string, hoy = hoyMadrid()): number {
  const ms = new Date(`${hoy}T00:00:00Z`).getTime() - new Date(`${alta}T00:00:00Z`).getTime();
  return Math.max(Math.round(ms / 86_400_000) + 1, 1);
}

// La semana en la que va el alumno según su alta (1 a 4, o 5 si ya está el día 21).
export function semanaActual(alta: string, hoy = hoyMadrid()): number {
  const semanas = MODULOS.filter((m) => m.id.startsWith("semana-") || m.id === "final");
  let n = 0;
  semanas.forEach((m, i) => {
    if (estaAbierto(alta, m.abre, hoy)) n = i + 1;
  });
  return n;
}
