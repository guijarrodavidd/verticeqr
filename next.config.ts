import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // mysql2 es un paquete de servidor: lo dejamos fuera del bundle del cliente.
  serverExternalPackages: ["mysql2"],
  // URLs limpias para las herramientas estáticas (public/<x>/index.html)
  async rewrites() {
    // conectar.verticeqr.com abre el formulario de conexiones (src/app/conectar).
    const conectar = [{ type: "host" as const, value: "conectar.verticeqr.com" }];
    return {
      beforeFiles: [
        { source: "/", has: conectar, destination: "/conectar" },
        { source: "/gracias", has: conectar, destination: "/conectar/gracias" },
      ],
      afterFiles: [
      { source: "/calculadora", destination: "/calculadora/index.html" },
      { source: "/diagnostico", destination: "/diagnostico/index.html" },
      { source: "/lienzo", destination: "/lienzo/index.html" },
      { source: "/agentes", destination: "/agentes/index.html" },
      { source: "/kits", destination: "/kits/index.html" },
      { source: "/prompts", destination: "/prompts/index.html" },
      { source: "/recepcionista", destination: "/recepcionista/index.html" },
      { source: "/claude", destination: "/claude/index.html" },
      // Los 7 recursos de los posts del 17 de octubre.
      { source: "/cerebro", destination: "/cerebro/index.html" },
      { source: "/50-prompts", destination: "/50-prompts/index.html" },
      { source: "/equipo", destination: "/equipo/index.html" },
      { source: "/15-prompts", destination: "/15-prompts/index.html" },
      { source: "/ventas", destination: "/ventas/index.html" },
      { source: "/asistentes", destination: "/asistentes/index.html" },
      { source: "/nivel", destination: "/nivel/index.html" },
      { source: "/gm", destination: "/gm/index.html" },
      { source: "/skills", destination: "/skills/index.html" },
      // Recurso del post CARPETA (3-dic-2026): las 40 skills de Claude para tu hotel, en 8 carpetas.
      { source: "/skills-hotel", destination: "/skills-hotel/index.html" },
      // Los 4 recursos de diciembre (2026): el manual, la guía de los informes, el organigrama y los 100 recursos.
      { source: "/manual", destination: "/manual/index.html" },
      { source: "/guia-informes", destination: "/guia-informes/index.html" },
      { source: "/organigrama", destination: "/organigrama/index.html" },
      { source: "/100-recursos", destination: "/100-recursos/index.html" },
      // Recurso del post HORAS (dic-2026): la calculadora de las horas de despacho.
      { source: "/horas", destination: "/horas/index.html" },
      // Páginas de los correos de Abreu (16-dic-2026): lo que devolvió Claude entero en cada caso, y el test de por dónde empezar.
      { source: "/caso-cierre", destination: "/caso-cierre/index.html" },
      { source: "/caso-facturas", destination: "/caso-facturas/index.html" },
      { source: "/caso-resenas", destination: "/caso-resenas/index.html" },
      { source: "/caso-descuentos", destination: "/caso-descuentos/index.html" },
      { source: "/caso-turnos", destination: "/caso-turnos/index.html" },
      { source: "/por-donde-empiezo", destination: "/por-donde-empiezo/index.html" },
      // Recurso del post del revisor (dic-2026): la skill que corrige los informes del hotel.
      { source: "/revisor", destination: "/revisor/index.html" },
      { source: "/equipo-ia", destination: "/equipo-ia/index.html" },
      // Recurso del post AÑO (11-dic-2026): el año completo del director de hotel, 10 momentos y 40 guías.
      { source: "/calendario", destination: "/calendario/index.html" },
      // Recurso del post PROPIEDAD (11-dic-2026): la guía completa de Claude para tu hotel (las 36 guías de la propiedad).
      { source: "/guia-claude", destination: "/guia-claude/index.html" },
      // Recurso del post RUTINAS (14-dic-2026): Claude como director de hotel, 9 rutinas.
      { source: "/rutinas", destination: "/rutinas/index.html" },
      // Recurso del post SUBDIRECTOR (16-dic-2026): el subdirector de hotel en Claude Code, 8 tareas al día.
      { source: "/subdirector", destination: "/subdirector/index.html" },
      // Recurso del post TODO (18-dic-2026): tu equipo de Claude para todo el hotel, 48 piezas en 6 bloques.
      { source: "/todo", destination: "/todo/index.html" },
      // Recurso del post RESERVAS (21-dic-2026): el equipo de IA de un 5 estrellas para llenar tu hotel, 108 asistentes en 12 departamentos.
      { source: "/reservas", destination: "/reservas/index.html" },
      // Recurso MOTOR (post del motor completo, 22-dic-2026)
      { source: "/motor", destination: "/motor/index.html" },
      // Recurso VENDER (guía de ventas y marketing, 26-dic-2026)
      { source: "/vender", destination: "/vender/index.html" },
      // Recurso del post 50 (las finanzas en 50 skills, 27-dic-2026)
      { source: "/finanzas", destination: "/finanzas/index.html" },
      // Recurso DIRIGIR (la dirección completa de tu hotel, 48 skills, 31-dic-2026)
      { source: "/dirigir", destination: "/dirigir/index.html" },
      { source: "/aprende", destination: "/aprende/index.html" },
      // Recurso CLIENTES (post «Encuentra + cierra más reservas», 23-dic-2026)
      { source: "/clientes", destination: "/clientes/index.html" },
      { source: "/despacho", destination: "/despacho/index.html" },
      { source: "/informe", destination: "/informe/index.html" },
      // Recurso del post CURSO (18-nov-2026): el curso de Claude, 8 líneas y 40 módulos. Abierto, sin formulario.
      { source: "/curso", destination: "/curso/index.html" },
      // Recurso del post CLAUDE (11-dic-2026): «Aprende Claude desde 0 en tu hotel», el curso con 8 temas y 40 clases.
      { source: "/desde-0", destination: "/desde-0/index.html" },
      { source: "/propiedad", destination: "/propiedad/index.html" },
      // Recurso del post DIRECTOR (25-nov-2026): «Claude, director de hotel», 9 rutinas. Abierto, sin formulario.
      { source: "/director", destination: "/director/index.html" },
      // Página de confirmación de la llamada (25-nov-2026): confirmar y vídeos por situación. Sin enlazar.
      { source: "/antes-de-la-llamada", destination: "/antes-de-la-llamada/index.html" },
      // Landing del programa Director con Claude (aparte de Vértice).
      { source: "/programa", destination: "/programa/index.html" },
      // Panel de ejemplo del plan A medida (Hotel Brisalta, inventado). Sin enlazar.
      { source: "/panel-agentes", destination: "/panel-agentes/index.html" },
      // Demo privada de la carta de Casa Román (app Angular): cualquier ruta
      // dentro de la demo la resuelve su index.html. Sin enlazar desde la web.
      { source: "/d/casaroman-v7k2/:path*", destination: "/d/casaroman-v7k2/index.html" },
      { source: "/d/indigo-7c41/:path*", destination: "/d/indigo-7c41/index.html" },
      { source: "/d/nooe-a332/:path*", destination: "/d/nooe-a332/index.html" },
      { source: "/d/sheraton-5e38/:path*", destination: "/d/sheraton-5e38/index.html" },
      { source: "/d/fiestainn-aec3/:path*", destination: "/d/fiestainn-aec3/index.html" },
      { source: "/d/carris-a793/:path*", destination: "/d/carris-a793/index.html" },
      { source: "/d/figuerola-dfcc/:path*", destination: "/d/figuerola-dfcc/index.html" },
      { source: "/d/teddys-ab10/:path*", destination: "/d/teddys-ab10/index.html" },
      { source: "/d/hotel23-0240/:path*", destination: "/d/hotel23-0240/index.html" },
      { source: "/d/cartesiano-4510/:path*", destination: "/d/cartesiano-4510/index.html" },
      { source: "/d/catedral-f4c1/:path*", destination: "/d/catedral-f4c1/index.html" },
      { source: "/d/avenc-5543/:path*", destination: "/d/avenc-5543/index.html" },
      { source: "/d/montecastillo-7aaf/:path*", destination: "/d/montecastillo-7aaf/index.html" },
      { source: "/d/realdelaloma-f877/:path*", destination: "/d/realdelaloma-f877/index.html" },
      { source: "/d/decapolis-d386/:path*", destination: "/d/decapolis-d386/index.html" },
      { source: "/d/megapolis-02dd/:path*", destination: "/d/megapolis-02dd/index.html" },
      { source: "/d/rosehall-61f7/:path*", destination: "/d/rosehall-61f7/index.html" },
      { source: "/d/quintaeden-e58f/:path*", destination: "/d/quintaeden-e58f/index.html" },
      { source: "/d/vibra-d5e4/:path*", destination: "/d/vibra-d5e4/index.html" },
      { source: "/d/mayan-4c74/:path*", destination: "/d/mayan-4c74/index.html" },
      { source: "/d/dreams-711d/:path*", destination: "/d/dreams-711d/index.html" },
      { source: "/d/presidente-cc35/:path*", destination: "/d/presidente-cc35/index.html" },
      { source: "/d/izaga-ca5b/:path*", destination: "/d/izaga-ca5b/index.html" },
      { source: "/d/agentes-9830/:path*", destination: "/d/agentes-9830/index.html" },
      { source: "/d/amic-b801/:path*", destination: "/d/amic-b801/index.html" },
      { source: "/d/panel-2819/:path*", destination: "/d/panel-2819/index.html" },
      { source: "/d/plazaelbosque-fb94/:path*", destination: "/d/plazaelbosque-fb94/index.html" },
      { source: "/d/uman-a055/:path*", destination: "/d/uman-a055/index.html" },
      { source: "/d/aldea-07ac/:path*", destination: "/d/aldea-07ac/index.html" },
      { source: "/d/hovima-d1be/:path*", destination: "/d/hovima-d1be/index.html" },
      { source: "/d/ananda-4260/:path*", destination: "/d/ananda-4260/index.html" },
      { source: "/d/stella-5f22/:path*", destination: "/d/stella-5f22/index.html" },
      { source: "/d/bordeluz-89c9/:path*", destination: "/d/bordeluz-89c9/index.html" },
      ],
    };
  },
  async redirects() {
    return [
      { source: "/auditoria", destination: "/auditoria/index.html", permanent: false },
      { source: "/auditoria-rs", destination: "/auditoria-room-service/index.html", permanent: false },
      { source: "/auditoria-room-service", destination: "/auditoria-room-service/index.html", permanent: false },
      { source: "/mapa", destination: "/mapa/index.html", permanent: false },
      { source: "/biblioteca", destination: "/biblioteca/index.html", permanent: false },
      // Recurso abierto, sin formulario (prueba de noviembre de 2026)
      { source: "/recurso/guia", destination: "/recurso/propiedad", permanent: false },
      // Solicitud de plaza de la Implantación: los enlaces que la gente escribe a mano llevan a /plaza.
      { source: "/recurso/plaza", destination: "/plaza", permanent: false },
      { source: "/recurso/agentes-plaza", destination: "/plaza", permanent: false },
      { source: "/solicitud", destination: "/plaza", permanent: false },
    ];
  },
};

export default nextConfig;
