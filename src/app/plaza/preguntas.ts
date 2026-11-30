// Solicitud de plaza de la Implantación con Héctor (post AGENTES, «Tu hotel con agentes que trabajan solos»).
// Se abren 5 plazas y entran las 5 solicitudes más cualificadas. Todo se elige con un clic; las tareas se escriben.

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
    id: "no_llegas",
    texto: "¿Qué pasa la semana que no llegas?",
    ayuda: "Puedes marcar varias.",
    multiple: true,
    opciones: ["Me lo llevo a casa o al fin de semana", "Llega tarde a la propiedad", "Lo hago a medias", "Se queda sin hacer"],
  },
  {
    id: "habitaciones",
    texto: "¿Cuántas habitaciones tiene el hotel?",
    opciones: ["Menos de 40", "De 40 a 100", "De 100 a 250", "Más de 250"],
  },
  {
    id: "tipo",
    texto: "¿El hotel es independiente o de un grupo?",
    opciones: ["Independiente", "Grupo pequeño (2 a 5 hoteles)", "Cadena"],
  },
  {
    id: "ia",
    texto: "¿Qué relación tienes hoy con la IA?",
    opciones: ["Casi no la uso", "La pruebo de vez en cuando", "La uso cada semana", "Ya tengo algo automatizado"],
    otro: "Opcional: ¿qué usas o qué has probado?",
  },
  {
    id: "datos",
    texto: "¿Qué puedes sacar hoy de tus programas?",
    ayuda: "Puedes marcar varias.",
    multiple: true,
    opciones: ["Excel propios", "Informes del programa de reservas", "Totales de la caja", "Facturas de proveedores", "No lo sé"],
  },
  {
    id: "horas",
    texto: "¿Puedes dedicarle unas 4 horas a la semana durante 3 meses?",
    ayuda: "Una es nuestra llamada y las otras 3 son tuyas, con los datos de tu hotel.",
    opciones: ["Sí", "Depende de la temporada", "No"],
  },
  {
    id: "paga",
    texto: "¿Quién paga el programa?",
    opciones: ["Yo", "El hotel", "Aún no lo sé"],
  },
  {
    id: "decide",
    texto: "¿Quién tiene que dar el sí?",
    opciones: ["Decido yo", "Lo tiene que aprobar la dirección o la propiedad"],
  },
  {
    id: "cuando",
    texto: "¿Cuándo quieres empezar?",
    opciones: ["En diciembre", "En enero", "En febrero o más adelante"],
  },
];

export type Prioridad = "alta" | "media" | "baja";

// Para elegir las 5 plazas: suma puntos por puesto, horas que pierde, tiempo para el programa, quién paga, quién
// decide y cuándo empieza (máximo 9). Si no tiene las 4 horas a la semana, baja directamente.
export function calcularPrioridad(r: Record<string, string>): { prioridad: Prioridad; puntos: number } {
  const empieza = (id: string, ...v: string[]) => v.some((x) => (r[id] ?? "").startsWith(x));
  let puntos = 0;
  if (empieza("cargo", "Director", "Subdirector", "Propiedad")) puntos += 2;
  else if (empieza("cargo", "Jefe")) puntos += 1;
  if (empieza("horas_tarea", "De 5 a 10", "Más de 10")) puntos += 2;
  else if (empieza("horas_tarea", "De 2 a 5")) puntos += 1;
  if (empieza("horas", "Sí")) puntos += 2;
  else if (empieza("horas", "Depende")) puntos += 1;
  if (empieza("paga", "Yo", "El hotel")) puntos += 1;
  if (empieza("decide", "Decido yo")) puntos += 1;
  if (empieza("cuando", "En diciembre", "En enero")) puntos += 1;
  if (empieza("horas", "No")) return { prioridad: "baja", puntos };
  return { prioridad: puntos >= 7 ? "alta" : puntos >= 4 ? "media" : "baja", puntos };
}
