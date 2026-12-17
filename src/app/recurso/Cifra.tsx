"use client";

import { useEffect, useRef, useState } from "react";

// Cifra que cuenta desde 0 cuando entra en pantalla (cifras de autoridad).
// Sin JavaScript o con «reducir movimiento» se ve directamente el número final.
export function Cifra({ valor, prefijo = "", sufijo = "", ms = 1600 }: { valor: number; prefijo?: string; sufijo?: string; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(valor);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    let raf = 0;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        obs.disconnect();
        const t0 = performance.now();
        const paso = (t: number) => {
          const p = Math.min(1, (t - t0) / ms);
          setN(Math.round(valor * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(paso);
        };
        raf = requestAnimationFrame(paso);
      },
      { threshold: 0.4 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [valor, ms]);

  return (
    <span ref={ref} style={{ fontVariantNumeric: "tabular-nums" }}>
      {prefijo}
      {n.toLocaleString("es-ES")}
      {sufijo}
    </span>
  );
}
