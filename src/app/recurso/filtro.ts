// Preguntas del filtro en los recursos de Héctor (marca "hector").
// Se contestan con un clic y sirven para dos cosas: saber a quién llamar
// primero (prioridad) y personalizar la página de entrega con su dolor.

export type PreguntaFiltro = {
  id: "puesto" | "tarea" | "horas" | "hoy" | "cuando";
  texto: string;
  opciones: string[];
};

export const FILTRO: PreguntaFiltro[] = [
  {
    id: "puesto",
    texto: "¿Cuál es tu puesto?",
    opciones: ["Dirección general", "Subdirección", "Jefe de departamento", "Propiedad", "Otro"],
  },
  {
    id: "tarea",
    texto: "¿Qué te quita más horas cada semana?",
    opciones: [
      "Informes y cierre de mes",
      "Lo que pide la propiedad",
      "Cuadrantes y turnos",
      "Partes y correos del equipo",
      "Reseñas",
    ],
  },
  {
    id: "horas",
    texto: "¿Cuántas horas a la semana se te van en eso?",
    opciones: ["Menos de 2", "De 2 a 5", "De 5 a 10", "Más de 10"],
  },
  {
    id: "hoy",
    texto: "¿Cómo lo haces hoy?",
    opciones: ["A mano, con Excel", "Lo hace alguien del equipo", "Con ChatGPT o Claude en el chat", "Con algún programa"],
  },
  {
    id: "cuando",
    texto: "¿Para cuándo lo quieres resuelto?",
    opciones: ["Este mes", "En los próximos 3 meses", "Solo estoy mirando"],
  },
];

export type RespuestasFiltro = Partial<Record<PreguntaFiltro["id"], string>>;

export type Prioridad = "alta" | "media" | "baja";

// Alta: decide, se le van 2 horas o más y lo quiere resolver pronto. Se le
// llama el mismo día. Media: cumple una de las dos (decide o tiene prisa).
// Baja: el resto, que entra en los correos de bienvenida.
export function calcularPrioridad(r: RespuestasFiltro): Prioridad {
  const decide = ["Dirección general", "Subdirección", "Propiedad"].includes(r.puesto ?? "");
  const prisa = ["Este mes", "En los próximos 3 meses"].includes(r.cuando ?? "");
  const horas = !!r.horas && r.horas !== "Menos de 2";
  if (decide && prisa && horas) return "alta";
  if (decide || prisa) return "media";
  return "baja";
}

export const QUE_HACER: Record<Prioridad, string> = {
  alta: "llamar hoy",
  media: "mensaje por WhatsApp y Calendly",
  baja: "correos de bienvenida",
};

// Lo que lee en la página de entrega según lo que más le quita horas.
export const POR_TAREA: Record<string, { titulo: string; texto: string }> = {
  "Informes y cierre de mes": {
    titulo: "Lo del cierre de mes tiene arreglo",
    texto: "Le pasas los Excel del mes y Claude te devuelve el cierre con la cuenta de cada cifra, para que tú solo lo revises.",
  },
  "Lo que pide la propiedad": {
    titulo: "Lo de los informes para la propiedad tiene arreglo",
    texto: "Con los números del mes, Claude te prepara el informe para los dueños y tú lo revisas antes de mandarlo.",
  },
  "Cuadrantes y turnos": {
    titulo: "Lo de los cuadrantes tiene arreglo",
    texto: "Con la ocupación prevista y las vacaciones ya metidas, Claude te saca el cuadrante de la semana en unos minutos.",
  },
  "Partes y correos del equipo": {
    titulo: "Lo de los partes y los correos tiene arreglo",
    texto: "Los partes del equipo se juntan solos y el lunes a las 8 los tienes en una página, con lo urgente arriba.",
  },
  Reseñas: {
    titulo: "Lo de las reseñas tiene arreglo",
    texto: "Claude te prepara la respuesta de cada reseña con lo que pasó de verdad, y tú la revisas antes de publicarla.",
  },
};

export const COOKIE_FILTRO = "rec_filtro";
