// Catálogo de recursos que se entregan desde /recurso/[slug].
//
// Para publicar un recurso nuevo solo se añade una entrada aquí: la landing,
// el formulario y la página de entrega salen de la misma plantilla. El lead
// se guarda en la tabla `leads` con origen "recurso:<slug>", así que aparece
// en /app/leads sin tocar nada más.
//
// Todos los recursos, también los que se añadan, dan de alta en MailerLite al
// pedirlos (src/lib/mailerlite.ts): con marca "hector" o sin marca, entran en
// «Recursos Héctor» con su bienvenida. Un recurso nuevo va siempre aquí y por
// /recurso/<slug>; un formulario aparte no pasa por MailerLite.

export type Recurso = {
  slug: string;
  // Etiqueta del sello de arriba ("Recurso gratuito", "Plantilla"…).
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  // Lo que se lleva, en 3-5 líneas cortas. Opcional.
  incluye?: string[];
  // A dónde se le manda tras rellenar el formulario.
  destino: string;
  // Texto del botón de la página de entrega.
  cta: string;
  // De quién es: "vertice" (por defecto, Método Fricción 0) o "hector" (Héctor García: aprender a montarlo tú).
  marca?: "vertice" | "hector";
  // Pide crear cuenta con correo y contraseña en el mismo formulario (src/lib/cuentas.ts).
  // Después entra cuando quiera en /mis-recursos y ahí tiene todo lo que ha pedido.
  cuenta?: boolean;
  // Descargable privado: vive en privado/recursos/<fichero> (fuera de public/) y solo
  // se sirve en /recurso/<slug>/descargar a quien lo ha pedido. `nombre` es el del archivo
  // que se le guarda.
  archivo?: { fichero: string; nombre: string };
};

export const RECURSOS: Recurso[] = [
  {
    slug: "kits",
    etiqueta: "Recurso gratuito",
    titulo: "Los 3 Kits del Director",
    subtitulo:
      "12 prompts para Claude o ChatGPT: el cierre de mes para la propiedad, las fugas del F&B y lo que el huésped quiso comprar y no pudo.",
    incluye: [
      "kit-propiedad: el GOP explicado en una página y el PMS en 3 números",
      "kit-fnb: ingeniería de carta, fugas y ventas cruzadas",
      "kit-huesped: ventas perdidas en reseñas y email pre-llegada",
      "Cada prompt le prohíbe a la IA inventarse cifras",
    ],
    destino: "/kits",
    cta: "Abrir los 3 kits",
  },
  {
    slug: "agentes",
    etiqueta: "Recurso gratuito",
    titulo: "Los 9 Agentes del Director",
    subtitulo:
      "El equipo que no cuenta en plantilla: 9 agentes para Claude o ChatGPT que miden, venden y quitan fricción. Tú les pasas los datos y tú decides.",
    incluye: [
      "Métricas: cuánto ingreso por huésped se te escapa y el informe para la propiedad",
      "Venta: qué ofrecer a cada huésped, cuándo y con quién",
      "Fricción: por qué no te piden y cómo vender más sin sumar personal",
      "Ninguno inventa cifras ni te pide contratar a nadie",
    ],
    destino: "/agentes",
    cta: "Abrir los 9 agentes",
  },
  {
    slug: "prompts",
    etiqueta: "Recurso gratuito",
    titulo: "30 Prompts para Directores de Hotel",
    subtitulo:
      "Copias, pegas en Claude o ChatGPT y cambias lo que va entre corchetes. Del cierre de mes a la carta, las reseñas y el equipo.",
    incluye: [
      "30 prompts en 7 áreas del hotel",
      "Cada uno te dice qué datos pegar",
      "Ninguno te pide contratar a nadie",
    ],
    destino: "/prompts",
    cta: "Abrir los 30 prompts",
  },
  {
    slug: "fugas",
    etiqueta: "Plantilla gratuita",
    titulo: "Las 66 Fugas del F&B",
    subtitulo:
      "66 momentos en los que el huésped quiere gastar y no puede, en 6 zonas del hotel, y cómo se tapa cada uno sin sumar personal.",
    incluye: [
      "66 fugas en 6 zonas, urbano y vacacional",
      "Cómo se tapa cada una, paso a paso",
      "El primer paso de esta semana y cómo medirlo",
    ],
    // Cuando esté en Drive como Hoja de Google compartida, cambia esto por su enlace.
    destino: "/descargables/las-66-fugas-del-fb.xlsx",
    cta: "Descargar la hoja",
  },
  {
    slug: "biblioteca",
    etiqueta: "Recurso gratuito",
    titulo: "La Biblioteca de Ingresos Hoteleros",
    subtitulo:
      "19 carpetas para subir el margen del hotel sin sumar una persona: propiedad, margen, datos, room service, experiencias y plantillas.",
    incluye: [
      "19 carpetas, 30 documentos",
      "El informe de una página para la propiedad",
      "Checklists de turno listos para imprimir",
    ],
    destino: "/biblioteca",
    cta: "Abrir la biblioteca",
  },
  {
    slug: "recepcionista",
    etiqueta: "Recurso gratuito",
    titulo: "El Recepcionista IA",
    subtitulo:
      "Contesta a tus huéspedes a cualquier hora, en su idioma y con el tono de tu hotel. Y cuando la pregunta esconde una venta, la hace.",
    incluye: [
      "Las instrucciones completas para Claude o ChatGPT, listas para copiar",
      "La ficha de tu hotel para rellenar en 5 minutos",
      "Dos conversaciones reales de ejemplo, en inglés y en español",
      "Seis mensajes de prueba para ver si detecta la venta",
    ],
    destino: "/recepcionista",
    cta: "Abrir el Recepcionista IA",
  },
  {
    slug: "claude",
    etiqueta: "Recurso gratuito",
    titulo: "Claude Opus 5.5 para Hoteles",
    subtitulo:
      "Un solo proyecto de Claude que hace el trabajo de 9 personas en tu hotel: el cierre de mes, los márgenes, la venta antes del check-in y lo que recepción repite cada día.",
    incluye: [
      "Las instrucciones completas, en un solo bloque para copiar",
      "Los 9 especialistas dentro: del cierre de mes a la venta antes del check-in",
      "Cómo pedirle cada tarea, lista para copiar",
      "La ficha de tu hotel para rellenar en 5 minutos",
    ],
    destino: "/claude",
    cta: "Abrir Claude para Hoteles",
  },
  // Los 7 recursos de los posts del 17 de octubre de 2026.
  {
    slug: "cerebro",
    etiqueta: "Recurso gratuito",
    titulo: "Tu hotel entero, dentro de Claude",
    subtitulo:
      "El cerebro de tu hotel dentro de Claude: un CLAUDE.md con todo el contexto y 6 Skills listas para subir. Todo para ganar más con cada huésped sin sumar a nadie.",
    incluye: [
      "CLAUDE.md: la plantilla con el contexto de tu hotel",
      "6 Skills de Claude: Carta, Room service, Experiencias, Alianzas, Huésped y Dirección",
      "60 prompts listos para copiar",
      "Calculadora: cuánto se te escapa cada mes",
    ],
    destino: "/cerebro",
    cta: "Abrir el cerebro y los 60 prompts",
  },
  {
    slug: "50-prompts",
    etiqueta: "Recurso gratuito",
    titulo: "50 prompts para directores de hotel",
    subtitulo:
      "Lo que te lleva una semana de despacho, Claude lo hace en una tarde. Copias, pegas tus datos y cambias lo que va entre corchetes.",
    incluye: [
      "Dueños: resumen de una página, cierre de mes y presupuesto",
      "Equipo: turnos, formación de nuevos y checklists de cada puesto",
      "Huésped y ventas: reseñas, quejas convertidas en tareas, carta y excursiones",
      "Marketing: posts, web y ofertas de temporada",
    ],
    destino: "/50-prompts",
    cta: "Abrir los 50 prompts",
  },
  {
    slug: "equipo",
    etiqueta: "Recurso gratuito",
    titulo: "El equipo que no tienes que contratar",
    subtitulo:
      "7 asistentes de Claude, uno por área de tu hotel, con sus instrucciones listas para pegar. Tú solo les pasas tus datos; te proponen y tú eliges.",
    incluye: [
      "Cómo montar el espacio de tu hotel en Claude, todo organizado",
      "La ficha de tu hotel lista para rellenar",
      "7 asistentes: Dirección, Equipo, Huéspedes, Ventas, Reseñas, Marketing y Cuentas",
      "21 peticiones para probarlos hoy",
    ],
    destino: "/equipo",
    cta: "Abrir los 7 asistentes",
  },
  {
    slug: "15-prompts",
    etiqueta: "Recurso gratuito",
    titulo: "15 prompts para que tu hotel gane más sin contratar a nadie",
    subtitulo:
      "Hechos con Claude: del dinero que se escapa cada mes al plan de temporada. Copias, pegas tus datos y listo.",
    incluye: [
      "Calculadora del dinero perdido, informe para los dueños y cierre de mes",
      "Carta que vende en 5 idiomas, excursiones y acuerdos con negocios de tu zona",
      "Mensaje antes de llegar, precios por temporada, reseñas y quejas",
      "Turnos, formación de nuevos, posts y plan de temporada",
    ],
    destino: "/15-prompts",
    cta: "Abrir los 15 prompts",
  },
  {
    slug: "ventas",
    etiqueta: "Recurso gratuito",
    titulo: "Todo tu hotel, en automático con Claude",
    subtitulo:
      "20 asistentes de Claude para las 5 áreas de tu hotel, cada uno con sus instrucciones. Tú solo le pasas tus datos y Claude te prepara el informe, los turnos, las respuestas o la carta.",
    incluye: [
      "20 asistentes listos para copiar en un Proyecto de Claude",
      "Dirección, Equipo, Huésped, Ventas y Marketing",
      "Qué datos pasarle a cada uno y un ejemplo de petición",
      "La ficha de tu hotel para no explicárselo de cero",
    ],
    destino: "/ventas",
    cta: "Abrir los 20 asistentes",
  },
  {
    slug: "asistentes",
    etiqueta: "Recurso gratuito",
    titulo: "15 asistentes de Claude que todo director de hotel debería tener",
    subtitulo:
      "Uno por tarea, del informe para los dueños al plan de la temporada. Los configuras una vez con los datos de tu hotel y después solo les pasas lo de cada día.",
    incluye: [
      "15 asistentes listos para pegar en Claude",
      "La petición de cada día, con huecos para rellenar",
      "Una ficha del hotel que sirve para los 15",
      "Lista para ir marcando los que ya tienes",
    ],
    destino: "/asistentes",
    cta: "Abrir los 15 asistentes",
  },
  {
    slug: "nivel",
    etiqueta: "Recurso gratuito",
    titulo: "Los 7 niveles de un director con Claude",
    subtitulo:
      "Un test de 7 preguntas para saber en qué nivel estás y el sistema completo para subir de uno a otro. Ninguno pide saber de tecnología: tú decides, Claude prepara.",
    incluye: [
      "Test de 7 preguntas: tu nivel en un minuto",
      "5 prompts base y la ficha de tu hotel para que Claude lo conozca",
      "4 asistentes por área: carta, equipo, reseñas y dueños",
      "El resumen del mes desde el informe del sistema y dos asistentes encadenados",
    ],
    destino: "/nivel",
    cta: "Hacer el test y subir de nivel",
  },
  {
    slug: "gm",
    etiqueta: "Recurso gratuito",
    titulo: "La guía completa GM 2026",
    subtitulo:
      "Todo lo que necesitas saber para dirigir tu hotel con IA. El trabajo de despacho de cada semana, listo para copiar en Claude o en ChatGPT, con ejemplos hechos y lo que tienes que revisar antes de enviarlo.",
    incluye: [
      "50 prompts por área: dirección, equipo, huésped, carta, experiencias, reseñas y precios",
      "20 asistentes con sus instrucciones completas, para pegar una vez y usar cada semana",
      "19 plantillas para rellenar, del cierre de mes al parte de turno",
      "Tu semana con IA: 4 horas y 25 minutos al mes y un plan de 30 días",
    ],
    destino: "/gm",
    cta: "Abrir la guía",
  },
  {
    slug: "skills",
    etiqueta: "Recurso gratuito",
    titulo: "6 skills de Claude para que tu hotel venda desde la habitación",
    subtitulo:
      "Una por cada cosa que vende tu hotel. Le pasas tus datos y cada skill te deja lista una parte de tu carta, en español y en inglés.",
    incluye: [
      "Servicio de habitación, mejoras y experiencias con negocios de tu zona",
      "Productos, packs para parejas y familias, y la guía de tu zona",
      "Cada una en un .zip listo para subir a Claude",
      "Un ejemplo hecho de cada una y lo que tienes que revisar",
    ],
    destino: "/skills",
    cta: "Abrir las 6 skills",
  },
  {
    slug: "despacho",
    etiqueta: "Recurso gratuito",
    titulo: "Tu despacho en automático",
    subtitulo:
      "Los 8 agentes que llevan el despacho de un hotel: el relevo de noche, las reseñas, el resumen del lunes, las bajas en pisos, el mantenimiento, los grupos, el restaurante y el cierre de mes.",
    incluye: [
      "La versión a mano de cada agente, para pegar en Claude o en ChatGPT",
      "Lo que hace cada uno cuando trabaja solo",
      "4 ejemplos hechos con un hotel inventado de 80 habitaciones",
      "El panel donde la dirección aprueba lo que necesita su OK",
    ],
    destino: "/despacho",
    cta: "Ver los 8 agentes",
  },
  {
    slug: "informe",
    etiqueta: "Recurso gratuito",
    titulo: "El informe de tu cierre de mes, listo en 2 minutos",
    subtitulo:
      "Mete los totales de tu mes y te salen los 12 números que miran los dueños y el informe de una página para mandárselo.",
    incluye: [
      "La calculadora con los 12 números del cierre de mes",
      "El informe para los dueños, listo para copiar",
      "La instrucción para Claude que comprueba que todo cuadra",
      "Cómo llega solo a los dueños cada día 1",
    ],
    destino: "/informe",
    cta: "Abrir el sistema de informes",
  },
  // Recursos que estuvieron abiertos sin formulario (prueba de noviembre de 2026).
  // Desde el 25-nov-2026 vuelven a pedir el correo antes de abrirse.
  {
    slug: "director",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "Claude, director de hotel",
    subtitulo:
      "Las 9 rutinas que te prepara Claude: cinco cada semana, del lunes con la semana que viene al viernes con los números para la propiedad, y cuatro cada mes, del cierre a los proveedores.",
    incluye: [
      "Lunes: la semana que viene, con ocupación, llegadas y grupos",
      "Martes a jueves: reseñas, turnos y grupos sin contestar",
      "Viernes: la semana en cinco líneas para la propiedad",
      "Cada mes: cierre, desviaciones, informe para los dueños y proveedores",
      "El prompt de cada rutina y un ejemplo ya hecho",
    ],
    destino: "/director",
    cta: "Abrir las 9 rutinas",
  },
  {
    slug: "propiedad",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "Todo lo que pide la propiedad, hecho con Claude",
    subtitulo:
      "36 guías en 7 fases, del presupuesto de enero al cierre del año. Cada guía es un prompt listo para pegar, con lo que le pasas a Claude y lo que te devuelve.",
    incluye: [
      "El presupuesto del año y el cierre de cada mes",
      "El informe para los dueños y la reunión con la propiedad",
      "Las obras que hay que justificar y los costes de personal",
      "Un ejemplo hecho en cada guía, con un hotel de 80 habitaciones",
    ],
    destino: "/propiedad",
    cta: "Abrir las 36 guías",
  },
  {
    slug: "desde-0",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "Aprende Claude desde 0 en tu hotel",
    subtitulo:
      "8 temas y 40 clases cortas, desde abrir tu cuenta hasta el cierre de mes. Cada clase trae la explicación, el prompt para copiar y un ejemplo ya hecho.",
    incluye: [
      "Primeros pasos, para empezar aunque no hayas abierto Claude nunca",
      "Dirección, recepción, personas, números, restaurante, pisos y comercial",
      "El prompt de cada clase, listo para copiar",
      "«Revísalo tú»: lo que tienes que comprobar antes de usarlo",
    ],
    destino: "/desde-0",
    cta: "Empezar por la clase 1",
  },
  {
    slug: "curso",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El curso de Claude para tu hotel",
    subtitulo:
      "8 líneas y 40 módulos para dominar Claude si diriges un hotel. Cada módulo trae la lección, el prompt para copiar y un ejemplo ya hecho.",
    incluye: [
      "Primeros pasos, para empezar aunque no lo hayas usado nunca",
      "Dirección, recepción, personas, números, restaurante, pisos y comercial",
      "El prompt de cada módulo, listo para copiar",
      "«Revísalo tú»: lo que tienes que comprobar antes de usarlo",
    ],
    destino: "/curso",
    cta: "Empezar el curso",
  },
  {
    slug: "equipo-ia",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "Tu hotel, con el equipo de un 5 estrellas",
    subtitulo:
      "52 agentes de IA en los 10 departamentos del hotel: un jefe por área y los agentes que trabajan con él, listos para montar en Claude.",
    incluye: [
      "Los 10 departamentos, de recepción a mantenimiento",
      "Qué hace cada agente y qué le pasas",
      "Las instrucciones de cada uno para descargar",
    ],
    destino: "/equipo-ia",
    cta: "Ver los 52 agentes",
  },
  {
    slug: "skills-hotel",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "Las skills de Claude para tu hotel",
    subtitulo:
      "40 skills para el despacho de un hotel, en 8 carpetas. Las subes a Claude una vez y desde ese momento sabe hacer cada tarea a tu manera, con los datos que le pases.",
    incluye: [
      "Dirección, números y cierre, recepción, personas y turnos",
      "Pisos y mantenimiento, restaurante y cocina, comercial y eventos",
      "«Tu Claude del hotel»: la ficha, tu forma de escribir y cómo pedirle las cosas",
      "Cada skill en un .zip listo para subir a Claude, con un ejemplo ya hecho",
    ],
    destino: "/skills-hotel",
    cta: "Abrir las 40 skills",
  },
  {
    slug: "horas",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El director de hotel de Claude",
    subtitulo:
      "Las 100 tareas de mesa de un hotel que Claude te deja preparadas, en 10 áreas. Marcas las que haces tú a mano y te sale cuántas horas a la semana se te van en ellas.",
    incluye: [
      "Las 100 tareas, de dirección y recepción a números y propiedad",
      "Tu número de horas a la semana, calculado con tus tiempos",
      "2 tareas resueltas con su prompt, el cierre de mes y el informe para los dueños",
      "Cada una con lo que le pasas a Claude y cómo queda",
    ],
    destino: "/horas",
    cta: "Abrir la calculadora",
  },
  {
    slug: "revisor",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El revisor de informes del hotel",
    subtitulo:
      "Una skill de Claude que te corrige cualquier informe del hotel antes de mandarlo, del cierre de mes al de la propiedad o la central. Te marca lo que falla y no te toca el texto.",
    incluye: [
      "La skill para subirla a Claude",
      "La versión para pegar en un proyecto, si no usas skills",
      "Un semáforo por apartado y las 3 preguntas que te van a hacer",
      "Un informe de ejemplo ya revisado",
    ],
    destino: "/revisor",
    cta: "Abrir el revisor",
  },
  {
    slug: "manual",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El manual completo de Claude para tu hotel",
    subtitulo:
      "El manual con el que un director de hotel deja a Claude 8 h 30 min de sus 15 horas de despacho a la semana. Cada agente es un prompt listo para pegar, con lo que le pasas y lo que te devuelve.",
    incluye: [
      "6 principios que siguen los directores que ya lo usan",
      "24 agentes paso a paso, del cuadrante del lunes al informe para los dueños",
      "El agente que reparte el trabajo de la semana entre los demás",
      "La tabla para medir tus horas y 7 prompts para pegar hoy",
    ],
    destino: "/manual",
    cta: "Abrir el manual",
  },
  {
    slug: "guia-informes",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "La guía completa de los informes de tu hotel",
    subtitulo:
      "50 recursos en 10 áreas para que Claude te deje hechos los informes de tu hotel, del resumen del lunes a la obra que tienes que justificar ante los dueños.",
    incluye: [
      "La semana del director, partes del día, turnos y personal",
      "Cierre de mes, informe para los dueños y presupuesto del año",
      "Reuniones y actas, huéspedes y reseñas, proveedores, obras e inversiones",
      "Cada recurso con su prompt para copiar y un ejemplo ya hecho",
    ],
    destino: "/guia-informes",
    cta: "Abrir la guía",
  },
  {
    // Recurso del post AÑO (11-dic-2026): la rueda de los 10 momentos del año.
    slug: "calendario",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El año completo del director de hotel con Claude",
    subtitulo:
      "10 momentos del año y 40 guías para llevar tu hotel de enero a diciembre. Empiezas por el mes en el que estás.",
    incluye: [
      "Enero, el presupuesto que pide la propiedad, y febrero, los precios de cada temporada",
      "Contratar en marzo, formar al equipo en mayo y aguantar julio con el hotel lleno",
      "Reseñas en agosto, balance en septiembre, Navidad en octubre y obras en noviembre",
      "El cierre del año en diciembre. Cada guía con su prompt para copiar y un ejemplo ya hecho",
    ],
    destino: "/calendario",
    cta: "Abrir el año completo",
  },
  {
    // Recurso del post PROPIEDAD (11-dic-2026, clon de la guía de Ramiro): las 36 guías de la propiedad con el título del post.
    slug: "guia-claude",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "La guía completa de Claude para tu hotel",
    subtitulo:
      "36 guías en 7 fases, del presupuesto del año al plan de 90 días. Cada guía es un prompt listo para pegar, con lo que le pasas a Claude y un ejemplo ya hecho.",
    incluye: [
      "El presupuesto del año y la previsión, el cierre de mes y lo que no cuadra",
      "El informe del mes para los dueños y la reunión con la propiedad",
      "Las obras y las inversiones, la plantilla y los costes de personal",
      "El cierre del año y el plan de 90 días, con un ejemplo hecho en cada guía",
    ],
    destino: "/guia-claude",
    cta: "Abrir la guía completa",
  },
  {
    // Recurso del post RUTINAS (14-dic-2026, clon de «Claude Code como jefe de marketing»): 9 rutinas del director.
    slug: "rutinas",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "Claude como director de hotel",
    subtitulo:
      "9 rutinas, 5 cada semana y 4 cada mes, con el día y la hora en que se lanza cada una. Cada rutina es un prompt listo para pegar, con un ejemplo ya hecho.",
    incluye: [
      "Lunes, la reunión de jefes, y martes, la ocupación y los precios",
      "Miércoles, comida y bebida, jueves, equipo y turnos, y viernes, el resumen para los dueños",
      "Cada mes, el cierre, el coste de personal, el mantenimiento y el informe para los dueños",
      "Un ejemplo hecho en cada rutina, con un hotel de 80 habitaciones",
    ],
    destino: "/rutinas",
    cta: "Abrir las 9 rutinas",
  },
  {
    // Recurso del post SUBDIRECTOR (16-dic-2026, clon del reloj de Jessie): el subdirector en Claude Code, 8 tareas al día.
    slug: "subdirector",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El subdirector de hotel",
    subtitulo:
      "Un subdirector que trabaja dentro de Claude Code y hace las mismas 8 tareas cada día, de las llegadas de las 7:00 al informe de las 18:00. Tú revisas y apruebas lo que sale.",
    incluye: [
      "El sistema completo en Claude Code, con su CLAUDE.md y las carpetas",
      "Las 8 tareas del día con sus prompts",
      "La plantilla del informe diario",
      "Un día resuelto de principio a fin con un hotel de 120 habitaciones",
    ],
    destino: "/subdirector",
    cta: "Abrir el subdirector",
  },
  {
    slug: "todo",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "Tu equipo de Claude para todo el hotel",
    subtitulo:
      "48 piezas en 6 bloques con todo lo que se repite cada mes en un hotel, del presupuesto del año al manual del hotel. Cada una con su prompt listo para pegar en Claude.",
    incluye: [
      "48 piezas ordenadas en 6 bloques: dirección, equipo y turnos, guías, textos, avisos y plantillas",
      "El prompt de cada una, listo para copiar en Claude",
      "Lo que le tienes que pasar y lo que te devuelve",
      "Lo que tienes que revisar tú antes de usarlo",
    ],
    destino: "/todo",
    cta: "Abrir las 48 piezas",
  },
  {
    slug: "clientes",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "Encuentra y cierra más reservas para tu hotel con Claude",
    subtitulo:
      "Un agente comercial que instalas en tu Claude y conectas a tu correo. Le escribes «Haz la ronda» y sus 8 agentes buscan eventos y empresas de tu zona, rescatan las consultas sin cerrar, escriben la propuesta y preparan el seguimiento. Nada sale sin tu ok.",
    incluye: [
      "La ficha comercial de tu hotel, que se rellena una vez",
      "Las instrucciones del agente para instalarlo en tu Claude, con búsqueda web, Gmail y Notion o Drive",
      "8 agentes: rastreador, consultas, propuesta, precio, corrector, seguimiento, empresas e informe, cada uno con un ejemplo hecho",
      "Las órdenes para usarlo y lo que tienes que revisar tú antes de mandar nada",
    ],
    destino: "/clientes",
    cta: "Abrir el agente",
  },
  {
    // Recurso del post APRENDE (1-ene-2027, rueda de «Your Claude VP of Sales»): curso de 40 lecciones en 10 módulos.
    slug: "aprende",
    marca: "hector",
    etiqueta: "Curso gratuito",
    titulo: "Aprende Claude para tu hotel · 40 lecciones",
    subtitulo:
      "40 lecciones en 10 módulos, desde la primera vez que abres Claude hasta tener agentes que trabajan solos. Cada lección te deja hecho algo de tu hotel, con los pasos, el prompt listo para pegar y lo que tienes que revisar tú.",
    incluye: [
      "Primeros pasos y tu hotel en Claude: la ficha, tus instrucciones y tu tono",
      "Lo que pide la propiedad y el cierre de mes en una página",
      "Vender más, menos Booking, turnos y equipo, partes y correos",
      "Tu primera skill, tu primer agente y las tareas que se hacen solas",
    ],
    destino: "/aprende",
    cta: "Abrir las 40 lecciones",
  },
  {
    // Recurso del post DIRIGIR (31-dic-2026, clon de «The Complete Claude Sales Department»): 48 skills, guías y plantillas en 6 bloques.
    slug: "dirigir",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "La dirección completa de tu hotel · 48 skills de Claude",
    subtitulo:
      "48 skills, guías y plantillas para dirigir tu hotel con Claude, ordenadas como lo vives: el cierre de cada mes, la semana de lunes a viernes, lo que te piden los dueños y el equipo. Cada una con su prompt para copiar, lo que le pasas, lo que te devuelve y lo que tienes que revisar tú.",
    incluye: [
      "Cierre de mes, desviaciones, presupuesto del año e informe para los dueños",
      "La semana del director, del lunes a las 8:00 al viernes a las 16:00",
      "La reunión trimestral, la obra que justificar, las tarifas y el plan del año",
      "Asistentes, 50 prompts para pegar hoy, plantillas y un plan de 4 semanas para empezar",
    ],
    destino: "/dirigir",
    cta: "Abrir las 48",
  },
  {
    // Recurso del post 50 (27-dic-2026, clon del «McKinsey en 50 compétences Claude» con los Reyes Magos): 50 skills de finanzas en 5 bloques.
    slug: "finanzas",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "Las finanzas en 50 skills de Claude · El kit del director de hotel",
    subtitulo:
      "Todo el trabajo de finanzas de un hotel en 50 skills de Claude, de la factura del proveedor al informe para la propiedad. Cada una con su prompt para copiar, lo que le pasas, lo que te devuelve y lo que tienes que revisar tú.",
    incluye: [
      "Facturas de proveedores, clientes, grupos y agencias, y la caja de recepción",
      "Cobros pendientes, impagos, conciliación bancaria y comisiones de Booking",
      "Cierre de mes, papeles para la gestoría, presupuesto y previsión de caja",
      "Coste por habitación, cuenta de resultados e informes para la propiedad y el banco",
    ],
    destino: "/finanzas",
    cta: "Abrir las 50 skills",
  },
  {
    // Recurso del post VENDER (26-dic-2026, clon de «La guía completa de Claude ventas y marketing»): 10 capítulos, 50 prompts, 12 plantillas.
    slug: "vender",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "La guía completa de Claude para equipos de ventas y marketing de hotel",
    subtitulo:
      "10 capítulos, 50 prompts y 12 plantillas para el equipo de ventas y recepción. Cada capítulo trae el método, los prompts para copiar, un ejemplo ya hecho y el error que debes evitar.",
    incluye: [
      "Cómo preparar Claude para el equipo, tu cliente ideal y por qué te eligen a ti",
      "La web y la reserva directa, grupos, empresas y eventos",
      "Redes, correos a antiguos huéspedes y la respuesta a las pegas",
      "Reseñas, previsión de ventas, vender más al huésped alojado y tu semana de ventas",
    ],
    destino: "/vender",
    cta: "Abrir la guía completa",
  },
  {
    slug: "motor",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El motor completo de tu hotel con Claude",
    subtitulo:
      "Una ficha con tu equipo, tus tarifas y tu forma de hablar, y 8 asistentes de Claude que trabajan con ella, de las llegadas de primera hora a la reunión con la propiedad. Cada uno con su prompt y un ejemplo ya hecho.",
    incluye: [
      "La ficha de tu hotel, que se rellena una vez y la leen todos los asistentes",
      "8 asistentes: llegadas, cuadrante, bajas, reseñas, grupos, averías, informe del mes y reunión de propiedad",
      "El prompt de cada uno, listo para copiar en Claude, con un ejemplo ya hecho",
      "Lo que tienes que revisar tú antes de mandarlo",
    ],
    destino: "/motor",
    cta: "Abrir el motor",
  },
  {
    slug: "reservas",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El equipo de IA de un 5 estrellas para llenar tu hotel",
    subtitulo:
      "108 asistentes de Claude en 12 departamentos con lo que hace el equipo comercial de un 5 estrellas, de la competencia al plan del trimestre. Cada uno con su prompt listo para pegar en Claude.",
    incluye: [
      "108 asistentes en 12 departamentos: competencia, huéspedes, Instagram, ofertas, grupos, reserva directa, números de ventas y más",
      "El prompt de cada uno, listo para copiar en Claude",
      "Lo que le tienes que pasar y lo que te devuelve",
      "Lo que tienes que revisar tú antes de usarlo",
    ],
    destino: "/reservas",
    cta: "Abrir los 108 asistentes",
  },
  {
    slug: "organigrama",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El equipo de tu hotel dentro de Claude",
    subtitulo:
      "36 agentes de Claude repartidos en 6 áreas, con un jefe de despacho que decide cada lunes qué toca. Tú le pasas tus datos y revisas lo que te deja hecho.",
    incluye: [
      "Recepción, pisos y mantenimiento, restaurante y cocina",
      "Comercial y eventos, personas y turnos, números y propiedad",
      "El jefe de despacho, que reparte el trabajo de la semana",
      "Cada agente con su prompt para copiar y un ejemplo ya hecho",
    ],
    destino: "/organigrama",
    cta: "Abrir el organigrama",
  },
  {
    slug: "100-recursos",
    marca: "hector",
    etiqueta: "Recurso gratuito",
    titulo: "El equipo completo de Claude para tu hotel",
    subtitulo:
      "100 recursos de Claude, 10 en cada departamento, del parte del día al balance del año. Cada uno es un prompt listo para pegar, con lo que le pasas y lo que te devuelve.",
    incluye: [
      "Dirección, recepción, pisos, mantenimiento y restaurante y bar",
      "Cocina, comercial y eventos, marketing y reseñas, personas y turnos",
      "Números y propiedad: cierre, presupuesto e informe para los dueños",
      "Cada recurso con su prompt para copiar y un ejemplo ya hecho",
    ],
    destino: "/100-recursos",
    cta: "Abrir los 100 recursos",
  },
  {
    // Post 2027 (28-dic-2026), el del libro que pasa páginas. Se deja el nombre de la landing (decisión de Héctor) y dentro va «La guía completa GM 2027».
    // El PDF se abre desde la página de gracias.
    slug: "gm2027",
    marca: "hector",
    etiqueta: "Guía gratuita en PDF",
    titulo: "La guía del GM con Claude 2027",
    subtitulo:
      "10 capítulos, 50 prompts y 20 asistentes para llevar el hotel con Claude en 2027. Cada capítulo acaba con los prompts y una plantilla que puedes usar el mismo día.",
    incluye: [
      "Cierre de mes, turnos del equipo y reuniones",
      "Mensajes al huésped, carta y room service y experiencias",
      "Reseñas y venta directa, con menos dependencia de Booking",
      "20 asistentes listos y tu plan de 30 días",
    ],
    destino: "/gm2027/la-guia-del-gm-con-claude-2027.pdf",
    cta: "Abrir la guía en PDF",
  },
  {
    // Post GUÍA GM (para el miércoles 30-dic-2026), calco de «The HR Guide to Claude 2027». El PDF se abre desde la página de gracias.
    slug: "guia-gm",
    marca: "hector",
    etiqueta: "Guía gratuita en PDF",
    titulo: "La guía del GM con Claude 2027",
    subtitulo:
      "10 capítulos, 40 prompts y 10 plantillas para el trabajo del director de hotel. Cada capítulo acaba con los prompts y una plantilla que puedes usar el mismo día.",
    incluye: [
      "Cómo empezar con Claude, el cierre de mes y las reuniones",
      "Ofertas y tarifas, la llegada del huésped y el manual del hotel",
      "Reseñas, huéspedes que repiten y el informe a la propiedad",
      "Huéspedes extranjeros, con los mensajes de recepción traducidos",
    ],
    destino: "/guia-gm/la-guia-del-gm-con-claude-2027.pdf",
    cta: "Descargar la guía en PDF",
  },
  // Plantilla: copia este bloque, cambia el slug, el título y el enlace, y ya
  // está publicada en /recurso/<slug>.
  {
    slug: "plantilla",
    etiqueta: "Recurso gratuito",
    titulo: "Título del recurso",
    subtitulo: "Una o dos frases que expliquen qué se lleva el director y para qué le sirve.",
    incluye: [
      "Lo primero que incluye",
      "Lo segundo que incluye",
      "Lo tercero que incluye",
    ],
    destino: "",
    cta: "Abrir el recurso",
  },
];

/**
 * El enlace pegado en un mensaje a veces llega con el punto o la coma de la
 * frase pegados («/recurso/gm,») o en mayúsculas por el corrector del móvil
 * («/recurso/GM»). Se limpia y se redirige a la buena en vez de dar 404.
 */
export function normalizarSlug(slug: string): string {
  let s = slug;
  try {
    s = decodeURIComponent(slug);
  } catch {
    // Un % suelto: se deja como venía.
  }
  return s.toLowerCase().replace(/[^a-z0-9-]+$/, "");
}

export const esDeHector = (r?: Recurso) => r?.marca === "hector";

export function getRecurso(slug: string): Recurso | undefined {
  return RECURSOS.find((r) => r.slug === slug);
}
