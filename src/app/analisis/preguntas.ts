// Análisis de tu caso: el cuestionario que va al final de los recursos de Héctor (curso, director, propiedad…).
// Sustituye al botón de reservar llamada, que nadie usaba: el director cuenta su caso y le escribimos nosotros.

export type Pregunta = {
  id: string;
  texto: string;
  ayuda?: string;
  multiple?: boolean;
  opciones: string[];
  otro?: string;
};

export const PREGUNTAS: Pregunta[] = [
  {
    id: "cargo",
    texto: "¿Cuál es tu puesto?",
    opciones: ["Director o directora", "Subdirector o subdirectora", "Jefe o jefa de área", "Propiedad", "Otro"],
    otro: "Si es otro, ¿cuál?",
  },
  {
    id: "tarea",
    texto: "¿Qué es lo que más horas te quita cada semana?",
    opciones: ["Informes y cierre de mes", "Lo que pide la propiedad", "Cuadrantes y turnos", "Partes y correos del equipo", "Reseñas", "Otra cosa"],
    otro: "Si es otra cosa, ¿cuál?",
  },
  {
    id: "horas_tarea",
    texto: "¿Cuántas horas a la semana se te van en eso?",
    ayuda: "Aunque sea a ojo.",
    opciones: ["Menos de 2", "De 2 a 5", "De 5 a 10", "Más de 10"],
  },
  {
    id: "hoy",
    texto: "¿Cómo lo haces hoy?",
    opciones: ["A mano, con Excel", "Lo hace alguien del equipo y lo reviso yo", "Con ChatGPT o Claude en el chat", "Con algún programa"],
  },
  {
    id: "ia",
    texto: "¿Qué relación tienes hoy con la IA?",
    opciones: ["Casi no la uso", "La pruebo de vez en cuando", "La uso cada semana", "Ya tengo algo automatizado"],
  },
  {
    id: "decide",
    texto: "¿Quién tiene que dar el sí para cambiar cómo se hace?",
    opciones: ["Decido yo", "Lo tiene que aprobar la dirección o la propiedad"],
  },
];

export type Prioridad = "alta" | "media" | "baja";

// Para saber a quién escribir primero: puesto, horas que pierde y quién decide (máximo 5).
export function calcularPrioridad(r: Record<string, string>): { prioridad: Prioridad; puntos: number } {
  const empieza = (id: string, ...v: string[]) => v.some((x) => (r[id] ?? "").startsWith(x));
  let puntos = 0;
  if (empieza("cargo", "Director", "Subdirector", "Propiedad")) puntos += 2;
  else if (empieza("cargo", "Jefe")) puntos += 1;
  if (empieza("horas_tarea", "De 5 a 10", "Más de 10")) puntos += 2;
  else if (empieza("horas_tarea", "De 2 a 5")) puntos += 1;
  if (empieza("decide", "Decido yo")) puntos += 1;
  return { prioridad: puntos >= 4 ? "alta" : puntos >= 2 ? "media" : "baja", puntos };
}
