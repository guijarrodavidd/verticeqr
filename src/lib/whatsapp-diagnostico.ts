// El primer WhatsApp a quien rellena /tu-diagnostico (copia del de IPAP, adaptado a hoteles).
// Hasta que esté la API de WhatsApp, sale desde el panel de leads: botón que abre
// WhatsApp con su número y este mensaje ya escrito.

export function mensajeDiagnostico(nombre: string): string {
  const n = nombre.trim().split(/\s+/)[0] || "";
  return (
    `Muy buenas${n ? ` ${n}` : ""}, soy Héctor García. Te escribo porque acabo de recibir tu formulario ` +
    `para el diagnóstico de cómo quitarte horas de oficina con Claude. Mientras lo preparo me gustaría ` +
    `conocer un poco mejor tu hotel. ¿Cuál llevas y en qué ciudad está?`
  );
}

// wa.me quiere el número solo con dígitos y con prefijo; sin prefijo se da por español.
export function enlaceWhatsApp(telefono: string, texto: string): string {
  let d = telefono.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (d.length === 9) d = `34${d}`;
  return `https://wa.me/${d}?text=${encodeURIComponent(texto)}`;
}
