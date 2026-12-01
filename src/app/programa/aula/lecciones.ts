import { CONTENIDOS_IMPLANTACION } from "./lecciones-implantacion";
// Contenido escrito de cada lección, por bloques, en el orden en que se lee.
// Una lección sin contenido aquí no se le enseña al alumno.

export type Bloque =
  | { tipo: "texto"; texto: string }
  | { tipo: "pasos"; items: string[] }
  | { tipo: "lista"; items: string[] }
  | { tipo: "prompt"; texto: string }
  | { tipo: "cita"; texto: string }
  | { tipo: "casos"; items: { titulo: string; texto: string }[] };

export type Seccion = { titulo: string; bloques: Bloque[] };

export type Contenido = {
  consigues: string;
  tiempo?: string;
  caso?: string;
  secciones: Seccion[];
  asiQueda?: Seccion;
  revisalo?: string[];
  siNoTeSale?: string[];
  recibes?: string[];
};

const CONTENIDOS_21: Record<string, Contenido> = {
  fundamentos: {
    consigues:
      "Sabes cuántas horas a la semana se te van en el despacho y cuántas te puede quitar Claude. Y te llevas hoy mismo la primera tarea hecha.",
    tiempo: "15 minutos",
    secciones: [
      {
        titulo: "Claude listo, en tres minutos",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Entra en **claude.ai** con el correo con el que trabajas y coge el plan **Pro**, de unos 20 € al mes. Con el gratis te quedas sin mensajes a mitad de tarea en cuanto le pasas un Excel entero.",
              "En **Ajustes**, apartado **Privacidad**, quita la opción de ayudar a mejorar Claude. Así lo que hablas con él no se usa para entrenarlo.",
              "En **Ajustes**, apartado **Perfil**, escribe quién eres y cómo quieres que te conteste. Por ejemplo: «Soy director de un hotel de 80 habitaciones en la costa. Contéstame corto, en castellano de España y sin tecnicismos».",
              "Descarga la app de Claude en el móvil y entra con la misma cuenta. Lo que empiezas en el despacho lo sigues en la ronda.",
            ],
          },
        ],
      },
      {
        titulo: "Lo que le pasas y lo que nunca",
        bloques: [
          {
            tipo: "lista",
            items: [
              "**Sí:** totales y porcentajes, la ocupación prevista, la carta, tus procedimientos y tus borradores.",
              "**Nunca:** nombres, DNI o pasaportes de huéspedes, tarjetas, nóminas con nombre, datos de salud ni contraseñas.",
            ],
          },
          { tipo: "texto", texto: "Si dudas, cambia el nombre por el cargo. «La gobernanta» le sirve igual para ayudarte." },
        ],
      },
      {
        titulo: "Tu radiografía",
        bloques: [
          {
            tipo: "texto",
            texto:
              "Abre un chat nuevo, pega esto y rellena los corchetes. Cuéntale tu semana como se la contarías a alguien que entra a trabajar contigo. Si vas con el móvil, díctalo.",
          },
          {
            tipo: "prompt",
            texto: `Soy [tu puesto] de un hotel de [habitaciones] habitaciones en [zona]. Quiero saber cuánto tiempo se me va en el despacho y qué parte me puedes preparar tú.

MI SEMANA
[lo que haces cada día, lo que te llega cada semana y lo que te toca a fin de mes, con lo que te lleva cada cosa, aunque sea a ojo]

LO QUE TE PIDO
1. Antes de nada, hazme de una en una las preguntas que te falten, sobre todo de los tiempos.
2. Después hazme un documento aparte con una tabla: la tarea, cada cuánto la hago, las horas que me lleva a la semana, si me la puedes preparar tú (sí, en parte o no) y las horas que me ahorrarías.
3. Debajo, el total de horas a la semana y al mes que se me van, y las que podría recuperar.
4. Por último, dime por qué tarea empezarías tú y por qué.

REGLAS
- Usa solo lo que yo te cuente. Si te falta un tiempo, pregúntamelo.
- Calcula el ahorro con prudencia, contando que yo reviso siempre lo que preparas.
- Comprueba que las sumas de la tabla cuadran antes de dármela.`,
          },
        ],
      },
      {
        titulo: "Tu primera tarea, hecha hoy",
        bloques: [
          {
            tipo: "texto",
            texto:
              "En el mismo chat, coge de la tabla una tarea que tengas pendiente esta semana, como un correo, el parte o un resumen, y pídesela ahora.",
          },
          {
            tipo: "prompt",
            texto: `De la tabla, coge [la tarea que tengas pendiente]. Te pego lo que tengo para hacerla:

[pega el parte, los números o el correo, sin nombres de personas]

Antes de nada, pregúntame lo que te falte. Después prepárame el borrador para que yo solo tenga que revisarlo y mandarlo.`,
          },
          { tipo: "texto", texto: "Apunta lo que has tardado y compáralo con lo que pusiste en la tabla. Esa diferencia es la primera hora que recuperas." },
        ],
      },
      {
        titulo: "Mándame tu radiografía",
        bloques: [
          {
            tipo: "texto",
            texto:
              "Hazle una captura a la tabla o descárgala y mándamela por WhatsApp. La miro con lo que me contaste en tu auditoría y te digo por dónde empezaría yo en tu hotel.",
          },
        ],
      },
    ],
    asiQueda: {
      titulo: "Así queda · un ejemplo con una semana inventada",
      bloques: [
        { tipo: "texto", texto: "Director de un hotel de 80 habitaciones en la costa." },
        {
          tipo: "lista",
          items: [
            "**Cuadrante de recepción y pisos,** cada semana: 4 h. En parte. Ahorra 2,5 h.",
            "**Cambios de turno por bajas:** 2 h. Sí. Ahorra 1,5 h.",
            "**Parte diario para la propiedad,** 30 minutos cada día laborable: 2,5 h. Sí. Ahorra 2 h.",
            "**Correos de huéspedes y reseñas:** 3 h. Sí. Ahorra 2 h.",
            "**Cierre de mes,** 8 h al mes: 2 h a la semana. En parte. Ahorra 1 h.",
            "**Reunión de jefes y su acta:** 1,5 h. En parte. Ahorra 0,5 h.",
          ],
        },
        {
          tipo: "texto",
          texto:
            "**Total:** 15 horas a la semana en el despacho, unas 60 al mes. Claude le puede preparar 9,5 horas a la semana, unas 38 al mes.",
        },
        {
          tipo: "cita",
          texto:
            "Yo empezaría por el cuadrante y los cambios de turno. Entre los dos son 6 horas a la semana, y cada baja te obliga a rehacerlo todo. Con tus reglas escritas una vez, el cambio sale en minutos.",
        },
      ],
    },
    revisalo: [
      "Que en lo que le has contado no haya nombres de personas.",
      "Que las horas de la tabla sean las tuyas y no un ejemplo genérico.",
      "Que las sumas cuadren. Si no, dile «repasa los totales».",
    ],
    siNoTeSale: [
      "Si no te hace un documento aparte, dile «ponme la tabla en un artefacto».",
      "Si te contesta largo y general, dile «más corto y solo con lo que te he contado yo».",
      "Si no ves los ajustes en el móvil, hazlo desde claude.ai en el ordenador. Se guardan para los dos.",
    ],
    recibes: ["Tu radiografía, con las horas que se te van y las que recuperas.", "Tu primera tarea, hecha hoy.", "Mi respuesta por WhatsApp con por dónde empezaría yo."],
  },

  "dia-02": {
    consigues: "Le pides las cosas a Claude para que la respuesta salga bien a la primera.",
    tiempo: "15 minutos",
    caso:
      "Un huésped de la 214 escribe molesto porque le hemos cobrado 23,50 € del minibar y dice que no consumió nada. Vas a escribirle el correo probando tres formas de pedírselo a Claude.",
    secciones: [
      {
        titulo: "Forma 1 · Pídele otra vez",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Abre un chat nuevo y escribe: «Escribe un correo para un huésped que reclama un cargo de minibar de 23,50 € que dice no haber consumido».",
              "La respuesta sale correcta, pero suena a plantilla.",
              "Pulsa dos veces el botón de **reintentar**, la flecha circular que hay debajo de la respuesta. Tendrás tres versiones.",
              "Quédate con lo mejor de cada una: «Junta el arranque de la segunda con el cierre de la tercera».",
            ],
          },
        ],
      },
      {
        titulo: "Forma 2 · Que te pregunte primero",
        bloques: [
          { tipo: "texto", texto: "Añade esta frase al final de cualquier petición:" },
          { tipo: "prompt", texto: "Antes de escribir nada, hazme las preguntas que necesites para hacerlo bien." },
          {
            tipo: "texto",
            texto:
              "Claude te preguntará lo que le falta, por ejemplo si se revisó el minibar al salir o qué le quieres ofrecer. Contesta en dos líneas y verás cómo cambia el correo.",
          },
        ],
      },
      {
        titulo: "Forma 3 · Dale un ejemplo de cómo escribes tú",
        bloques: [
          {
            tipo: "texto",
            texto:
              "Busca en tu bandeja de enviados un correo que te guste cómo quedó, corto y con tu forma de hablar. Pégalo en el mismo chat y debajo pídele el nuevo. Este es el que uso yo en el vídeo:",
          },
          {
            tipo: "cita",
            texto:
              "Hola Marta, gracias por avisarnos. Lo de la toalla en la 108 no tendría que haber pasado y ya lo hemos hablado con el equipo de pisos. Esta noche te dejamos en la habitación una botella de vino de la casa. Cualquier cosa, me escribes directamente. Un abrazo, Héctor",
          },
          { tipo: "prompt", texto: "Así escribo yo. Escribe el correo del minibar con este tono, en 60 palabras." },
          { tipo: "texto", texto: "Si lo quieres más largo, cambia 60 por 80 o 100." },
        ],
      },
      {
        titulo: "Las tres juntas",
        bloques: [
          {
            tipo: "prompt",
            texto: `Necesito responder a un huésped por correo.

QUÉ HA PASADO
[cuéntalo como me lo contarías a mí]

LO QUE PUEDO OFRECER
[por ejemplo, anular el cargo, o nada]

ASÍ ESCRIBO YO
[pega un correo tuyo que te guste]

Antes de escribir nada, hazme las preguntas que necesites para hacerlo bien. Después dame dos versiones, una de 120 palabras y otra de 60, con el tono de mi ejemplo.`,
          },
        ],
      },
      {
        titulo: "Casos ya rellenados",
        bloques: [
          {
            tipo: "texto",
            texto:
              "Si te cuesta arrancar, toca el que más se parezca a lo que tienes pendiente, cópialo y cambia los datos por los tuyos. En «Así escribo yo» pega siempre un correo tuyo: es lo que hace que suene a ti.",
          },
          {
            tipo: "casos",
            items: [
              { titulo: "Reseña de una estrella por el desayuno", texto: "Necesito responder a una reseña de una estrella en Google. La respuesta la va a leer cualquiera que mire el hotel.\n\nQUÉ HA PASADO\nUn cliente dice que el desayuno del domingo estaba frío y que a las 10:15 ya no quedaba fruta ni zumo natural. Es verdad: ese día se nos juntaron dos grupos y la reposición fue tarde. En el resto de la reseña habla bien de la habitación y de recepción.\n\nLO QUE PUEDO OFRECER\nNada en concreto, porque no sé quién es. Sí contar que desde esta semana hay una persona solo para el buffet los fines de semana.\n\nASÍ ESCRIBO YO\n[pega un correo tuyo que te guste]\n\nAntes de escribir nada, hazme las preguntas que necesites para hacerlo bien. Después dame dos versiones, una de 80 palabras y otra de 40, con el tono de mi ejemplo. Sin discutir con el cliente y sin frases de plantilla." },
              { titulo: "Ruido en la habitación de al lado y pide la noche gratis", texto: "Necesito responder a un huésped por correo.\n\nQUÉ HA PASADO\nUn huésped de la 312 se queja de que en la habitación de al lado hubo fiesta hasta las 2 de la madrugada. Llamó a recepción a la 1:10, subió el recepcionista y bajaron el volumen, pero a la media hora volvieron a empezar. Pide que le devolvamos la noche, que fueron 118 €.\n\nLO QUE PUEDO OFRECER\nDevolverle la mitad de esa noche, 59 €, o invitarle a cenar a dos personas en su próxima estancia. La noche entera no.\n\nASÍ ESCRIBO YO\n[pega un correo tuyo que te guste]\n\nAntes de escribir nada, hazme las preguntas que necesites para hacerlo bien. Después dame dos versiones, una de 120 palabras y otra de 60, con el tono de mi ejemplo." },
              { titulo: "Overbooking: tienes que mandarle a otro hotel", texto: "Necesito escribir a un cliente que llega esta tarde y al que no puedo alojar esta noche.\n\nQUÉ HA PASADO\nTenemos overbooking por un fallo con una agencia. Este cliente reservó directo hace dos meses una doble para dos noches. La primera noche le mando a otro hotel de la misma categoría a 600 metros.\n\nLO QUE PUEDO OFRECER\nLa noche en el otro hotel la pagamos nosotros, y el taxi de ida y vuelta también. La segunda noche ya duerme aquí, en una habitación superior al mismo precio.\n\nASÍ ESCRIBO YO\n[pega un correo tuyo que te guste]\n\nAntes de escribir nada, hazme las preguntas que necesites para hacerlo bien. Después dame el correo y un WhatsApp de tres líneas para mandárselo antes de que salga hacia aquí." },
              { titulo: "La propiedad pregunta por qué ha bajado el restaurante", texto: "Necesito responder a la propiedad por correo.\n\nQUÉ HA PASADO\nMe preguntan por qué el restaurante ha facturado 38.400 € en noviembre, frente a 44.100 € el año pasado. Este año hemos tenido 9 días menos de grupos con media pensión, y el cocinero de los fines de semana estuvo de baja tres semanas, así que cerramos las cenas de los domingos.\n\nLO QUE PUEDO OFRECER\nEl plan para diciembre: ya tenemos 4 cenas de empresa cerradas y las cenas de los domingos vuelven desde el día 7.\n\nASÍ ESCRIBO YO\n[pega un correo tuyo que te guste]\n\nAntes de escribir nada, hazme las preguntas que necesites para hacerlo bien. Después dame dos versiones, una de 150 palabras y otra de 70, con el tono de mi ejemplo. Que explique lo que ha pasado sin excusarse." },
              { titulo: "La lavandería vuelve a llegar tarde", texto: "Necesito escribir por correo a la empresa de lavandería.\n\nQUÉ HA PASADO\nEs la tercera vez este mes que la ropa de cama llega después de las 12:00, cuando lo pactado son las 9:00. El martes tuvimos 14 habitaciones sin poder hacer hasta las 13:30 y dos clientes esperando en recepción.\n\nLO QUE PUEDO OFRECER\nNada. Quiero que me digan qué van a cambiar, y avisar de que si vuelve a pasar en diciembre buscamos otra lavandería.\n\nASÍ ESCRIBO YO\n[pega un correo tuyo que te guste]\n\nAntes de escribir nada, hazme las preguntas que necesites para hacerlo bien. Después dame una versión de 100 palabras, firme y educada, con el tono de mi ejemplo." },
              { titulo: "Un grupo cancela fuera de plazo y no quiere pagar", texto: "Necesito responder por correo a una empresa que ha cancelado un grupo.\n\nQUÉ HA PASADO\nTenían 18 habitaciones para el 12 y el 13 de diciembre y han cancelado hace 5 días. Según el contrato, si se cancela con menos de 15 días se paga la mitad de la primera noche: 18 habitaciones a 95 € son 1.710 €, y la mitad, 855 €. Piden que no se lo cobremos porque se les ha suspendido el evento.\n\nLO QUE PUEDO OFRECER\nSi reservan otra fecha antes del 31 de marzo, les descontamos los 855 € de esa estancia. Si no, se cobran.\n\nASÍ ESCRIBO YO\n[pega un correo tuyo que te guste]\n\nAntes de escribir nada, hazme las preguntas que necesites para hacerlo bien. Después dame dos versiones, una de 120 palabras y otra de 60, con el tono de mi ejemplo. Que quede claro lo que dice el contrato sin sonar a abogado." },
              { titulo: "Alguien del equipo pide vacaciones que no puedes dar", texto: "Necesito responder por correo a una persona del equipo.\n\nQUÉ HA PASADO\nLa segunda de recepción pide las dos primeras semanas de agosto. En esas fechas ya tienen vacaciones otras dos personas de recepción y vamos a estar al 95 % de ocupación.\n\nLO QUE PUEDO OFRECER\nLa segunda quincena de julio o la segunda de septiembre, y que elija ella.\n\nASÍ ESCRIBO YO\n[pega un correo tuyo que te guste]\n\nAntes de escribir nada, hazme las preguntas que necesites para hacerlo bien. Después dame una versión de 90 palabras con el tono de mi ejemplo. Que quede claro que esas fechas no pueden ser y que se note que cuento con ella." },
              { titulo: "Dice que le habéis cobrado dos veces", texto: "Necesito responder a un huésped por correo.\n\nQUÉ HA PASADO\nUn huésped dice que le hemos cobrado dos veces la estancia, 342 € cada vez. Lo he mirado: el primer cobro falló y el banco solo tiene el dinero retenido, sin cobrar. Se libera solo en 5 a 7 días hábiles.\n\nLO QUE PUEDO OFRECER\nMandarle el justificante de que solo hay un cobro. Si pasados 7 días hábiles lo sigue viendo, que me escriba y lo miro yo con el banco.\n\nASÍ ESCRIBO YO\n[pega un correo tuyo que te guste]\n\nAntes de escribir nada, hazme las preguntas que necesites para hacerlo bien. Después dame dos versiones, una de 100 palabras y otra de 50, con el tono de mi ejemplo. Que lo entienda alguien que no sabe nada de pagos con tarjeta." },
            ],
          },
        ],
      },
    ],
    asiQueda: {
      titulo: "Así queda",
      bloques: [
        { tipo: "texto", texto: "**Lo que pregunta Claude**" },
        {
          tipo: "pasos",
          items: [
            "¿Se revisó el minibar al salir y qué faltaba?",
            "¿Es la primera vez que se aloja con vosotros?",
            "¿Hasta dónde puedes llegar, anular todo o una parte?",
          ],
        },
        {
          tipo: "texto",
          texto:
            "**Lo que le contestas:** se revisó al salir y faltaban una botella pequeña de cava, 15,50 €, y una bolsa de almendras, 8 €. Es su primera vez. Puedo anular las almendras.",
        },
        { tipo: "texto", texto: "**La versión corta, con tu tono**" },
        {
          tipo: "cita",
          texto:
            "Hola, gracias por escribirnos. Al salir faltaban un cava pequeño, de 15,50 €, y unas almendras, de 8 €. Como es tu primera vez con nosotros, las almendras corren de nuestra cuenta y el cargo se queda en 15,50 €. Si quieres el detalle, me escribes directamente. Un abrazo, Héctor",
        },
      ],
    },
    revisalo: [
      "Que los importes cuadren con el cargo real.",
      "Que no reconozca un error que no ha habido.",
      "Que lo que ofrece sea lo que tú le has dicho.",
    ],
    siNoTeSale: [
      "Si te hace demasiadas preguntas, dile «hazme solo las tres más importantes».",
      "Si no copia tu tono, dile «fíjate más en mi ejemplo, con frases igual de cortas».",
    ],
    recibes: ["Las tres formas de pedir, cada una con su antes y su después.", "El prompt del correo delicado."],
  },

  "dia-03": {
    consigues: "Claude conoce tu hotel y cómo trabajas, en una ficha que rellenas una sola vez.",
    tiempo: "15 minutos",
    secciones: [
      {
        titulo: "Paso a paso",
        bloques: [
          {
            tipo: "pasos",
            items: [
              "Descarga la plantilla **Ficha del hotel**, en Word, en Recursos.",
              "Rellena lo que sepas de memoria y deja en blanco lo demás. No le dediques más de 10 minutos.",
              "Abre un chat nuevo en Claude, adjunta la ficha con el clip y pega el prompt de abajo.",
              "Contesta lo que te pregunte y pídele la ficha completa. Guárdala, porque con ella montas tu proyecto.",
            ],
          },
        ],
      },
      {
        titulo: "Lo que lleva la ficha",
        bloques: [
          {
            tipo: "lista",
            items: [
              "**El hotel:** nombre, ubicación, tipo y habitaciones por tipo.",
              "**Servicios y horarios:** restaurante, bar, piscina y recepción.",
              "**Lo que se vende aparte,** con su precio: parking, salida tardía, cenas especiales o traslados.",
              "**El equipo por cargos,** sin nombres: qué departamentos hay y quién manda en cada uno.",
              "**Las temporadas:** qué meses son altos, medios y bajos.",
              "**Cómo escribes:** de tú o de usted, tu firma y el tono.",
              "**Lo que nunca debe hacer,** por ejemplo prometer una mejora gratis o un descuento sin consultarte.",
            ],
          },
        ],
      },
      {
        titulo: "El prompt",
        bloques: [
          {
            tipo: "prompt",
            texto:
              "Te adjunto la ficha de mi hotel. Léela entera y dime qué te falta para ayudarme en el día a día con correos, reseñas, informes y el equipo. Hazme las preguntas de una en una. Cuando acabemos, devuélveme la ficha completa con todo lo que te haya contado, en el mismo orden.",
          },
        ],
      },
    ],
    asiQueda: {
      titulo: "Así queda · Hotel Brisalta",
      bloques: [
        { tipo: "texto", texto: "**La respuesta de Claude**" },
        {
          tipo: "cita",
          texto:
            "He leído la ficha del Hotel Brisalta. Las habitaciones y los horarios están muy completos. Para ayudarte bien me faltan cuatro cosas. Quién lleva cada departamento, por cargo. Cómo firmas los correos y si a los dueños les hablas de tú o de usted. Lo que se paga aparte y a qué precio. Y las temporadas del hotel. Empezamos por la primera. ¿Qué departamentos tiene el hotel y quién es el responsable de cada uno?",
        },
        { tipo: "texto", texto: "Al acabar, Claude te devuelve la ficha completa. La del Hotel Brisalta la tienes de ejemplo en Recursos." },
      ],
    },
    revisalo: [
      "Que no haya nombres de empleados ni datos de huéspedes. Solo cargos.",
      "Que los precios y los horarios sean los de este año.",
      "Que el tono que describe sea el tuyo.",
    ],
    siNoTeSale: [
      "Si te pregunta demasiado, dile «pregúntame solo lo imprescindible».",
      "Si no puede leer el Word, copia el texto y pégalo en el chat.",
    ],
    recibes: ["La plantilla de la ficha del hotel, en Word.", "La ficha del Hotel Brisalta ya rellena, como ejemplo."],
  },
};

// Los 21 días y las lecciones de la mentoría.
export const CONTENIDOS: Record<string, Contenido> = { ...CONTENIDOS_21, ...CONTENIDOS_IMPLANTACION };
