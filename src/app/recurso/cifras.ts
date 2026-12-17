// Cifras de autoridad de los recursos de Héctor. Solo cifras verdaderas (17-dic-2026):
// - recursos: 38 publicados en /recurso + 56 nuevos de diciembre (recursos-dic-2026/nuevos)
//   + 33 agentes terminados (fabrica-agentes/CATALOGO.md, «Hecho») + 21 clases del programa = 148.
// - agentes: los 33 marcados «Hecho» en el catálogo de la fábrica.
// - conversaciones: más de 300 conversaciones de LinkedIn con directores y equipos de hotel.
// - áreas: las 10 del catálogo (dirección, recepción, reservas, pisos, mantenimiento,
//   restaurante y cocina, operaciones, comercial, administración, personas) más marketing y
//   redes, eventos y bar y piscina de los recursos nuevos.
// Cuando haya casos de éxito, van aparte y con nombre.
export const RECURSOS_TOTAL = 140;

export const CIFRAS = [
  { valor: RECURSOS_TOTAL, prefijo: "+", titulo: "Recursos para directores", texto: "Prompts, agentes y clases para la oficina del hotel. Cada uno trae un ejemplo ya hecho con un hotel de 80 habitaciones, para copiarlo con tus datos." },
  { valor: 33, prefijo: "", titulo: "Agentes funcionando", texto: "Hacen el cierre de mes, contestan las reseñas o pasan el relevo de noche, y te dejan el borrador para que solo lo apruebes." },
  { valor: 300, prefijo: "+", titulo: "Conversaciones con directores", texto: "Con directores y equipos de hotel que me cuentan qué les quita la semana y qué han probado." },
  { valor: 10, prefijo: "+", titulo: "Áreas del hotel cubiertas", texto: "De dirección y recepción a pisos, cocina, mantenimiento, comercial y personas, cada una con sus agentes." },
];

// Títulos reales de lo que hay dentro, para la cinta que pasa bajo las cifras.
export const TITULOS = [
  "Cierre de mes e informe para la propiedad",
  "Relevo del turno de noche",
  "Respuesta a las reseñas nuevas",
  "Previsión de cierre a mitad de mes",
  "Correos de reservas con dos tarifas",
  "Cuando falla alguien en pisos",
  "Cuadrante de la semana",
  "Coste de comida de la semana",
  "Mermas",
  "Alérgenos de la carta",
  "Pedido a proveedores",
  "Revisión de facturas",
  "Cobros pendientes",
  "Seguimiento de propuestas",
  "Correo de un grupo",
  "Salidas tardías",
  "Llegadas del día por departamento",
  "Averías por prioridad",
  "Consumo de energía",
  "Resumen del lunes",
  "Comunicados al equipo",
  "Bienvenida de los nuevos",
  "Eventos de empresa",
  "Calendario de contenido",
  "Caducidades y revisiones",
  "Precio medio",
];
