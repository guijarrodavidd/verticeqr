"use client";

import { useEffect } from "react";

// Al llegar a la página de gracias de un recurso con descargable, la descarga
// empieza sola. Si el navegador la bloquea, queda el botón de al lado.
export function AutoDescarga({ href }: { href: string }) {
  useEffect(() => {
    const t = setTimeout(() => {
      window.location.href = href;
    }, 900);
    return () => clearTimeout(t);
  }, [href]);
  return null;
}
