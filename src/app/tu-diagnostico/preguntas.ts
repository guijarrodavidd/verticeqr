// Las 6 preguntas del diagnóstico (copia de la estructura del de IPAP, 17-dic-2026).
// Debajo de cada pregunta va un argumento: un titular y dos párrafos que venden
// mientras contesta. Solo datos verdaderos: lo que sale de las conversaciones de
// Héctor con directores y cuentas que el lector puede comprobar.

export type Pregunta = {
  id: string;
  texto: string;
  opciones: string[];
  // Si la última opción deja escribir (p. ej. «Otra cosa»).
  libre?: boolean;
  argumento: { titulo: string; parrafos: string[]; ejemplo?: { etiqueta: string; lineas: string[] } };
};

export const PREGUNTAS: Pregunta[] = [
  {
    id: "horas",
    texto: "¿Qué es lo que más horas te quita ahora mismo?",
    opciones: [
      "Informes, cierre de mes y lo que pide la propiedad",
      "Turnos y cuadrantes del personal",
      "Reseñas y correos de clientes",
      "Presupuestos, grupos y eventos",
      "Coordinar al equipo y las reuniones",
      "Otra cosa",
    ],
    libre: true,
    argumento: {
      titulo: "Cada hotel tiene su tarea que se come la semana",
      parrafos: [
        "Cuando un director me cuenta su semana, lo primero que sale casi siempre son los informes y el cierre de mes. Detrás vienen los cuadrantes, las reseñas y los presupuestos de grupos.",
        "Todas tienen algo en común. Se hacen igual cada semana, con los mismos datos, y se pueden dejar preparadas para que tú solo revises.",
      ],
    },
  },
  {
    id: "cargo",
    texto: "¿Cuál es tu cargo en el hotel?",
    opciones: [
      "Director general",
      "Director de operaciones o subdirector",
      "Propiedad",
      "Jefe de departamento",
      "Otro",
    ],
    argumento: {
      titulo: "Los directores quieren volver a la operación",
      parrafos: [
        "En más de 300 conversaciones con directores y equipos de hotel se repite lo mismo. Los directores quieren salir de la oficina y volver a estar con el equipo y con el huésped, que es donde se nota su trabajo.",
        "Lo que te prepara Claude lo revisas tú y sale con tu firma. Tú decides qué se manda y qué no.",
      ],
    },
  },
  {
    id: "hoteles",
    texto: "¿Cuántos hoteles llevas?",
    opciones: ["Uno", "De 2 a 5", "Más de 5"],
    argumento: {
      titulo: "Lo que preparas en uno te sirve para el resto",
      parrafos: [
        "Un agente se prepara una vez. Después lo lanzas con los datos de cada hotel y te devuelve lo mismo para cada uno, con el mismo formato.",
        "Si llevas varios hoteles, el informe para la propiedad de los cinco sale en el rato que antes te llevaba uno.",
      ],
      ejemplo: {
        etiqueta: "Así queda el lunes a las 8",
        lineas: ["Ocupación de la semana que viene", "Llegadas y grupos día a día", "Lo que hay que preparar antes del viernes"],
      },
    },
  },
  {
    id: "ia",
    texto: "¿Cómo usas hoy la IA en tu trabajo?",
    opciones: [
      "No la he usado nunca",
      "ChatGPT de vez en cuando",
      "Claude de vez en cuando",
      "Ya tengo algo montado",
    ],
    argumento: {
      titulo: "Si sabes escribir un correo, sabes pedírselo a Claude",
      parrafos: [
        "Usado como chat, le preguntas y te contesta. Montado como agente, el lunes a las 8 ya tienes la semana preparada sin pedírsela.",
        "Para llegar ahí no hace falta programar. Se aprende con tu hotel delante, una tarea cada vez.",
      ],
    },
  },
  {
    id: "habitaciones",
    texto: "¿Cuántas habitaciones tiene tu hotel?",
    opciones: ["Menos de 50", "De 50 a 100", "De 101 a 200", "Más de 200"],
    argumento: {
      titulo: "Con tus datos y sin tocar los del huésped",
      parrafos: [
        "Claude trabaja con los informes que ya sacas del programa de recepción y de la caja. No hace falta conectarlo a nada ni darle datos de huéspedes.",
        "Da igual el tamaño. Cambia cuánto tiempo te ahorra, porque cuantas más habitaciones, más papeles salen cada semana.",
      ],
    },
  },
  {
    id: "oficina",
    texto: "¿Cuántas horas a la semana se te van en la oficina?",
    opciones: ["Menos de 5", "De 5 a 10", "De 10 a 20", "Más de 20"],
    argumento: {
      titulo: "Haz la cuenta de tu mes",
      parrafos: [
        "Con 10 horas a la semana son 43 al mes, más de una semana entera de trabajo sentado delante del ordenador.",
        "El diagnóstico te dice cuáles de esas horas puede dejarte preparadas Claude y por cuál empezar.",
      ],
    },
  },
];
