import { useEffect, useRef, useState } from 'react';

/** Число набегает от нуля, когда блок появляется на экране. При prefers-reduced-motion стоит сразу. */
export function CountUp({ value, locale, duration = 1800 }: { value: number; locale: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { setN(value); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / duration);
        setN(Math.round(value * (1 - Math.pow(1 - k, 4))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, duration]);
  const fmt = (v: number) => v.toLocaleString(locale === 'ru' ? 'ru-RU' : 'en-US');
  // Ширина держится по итоговому числу, чтобы строка не прыгала во время счёта.
  return <span ref={ref} style={{ display: 'inline-grid', fontVariantNumeric: 'tabular-nums' }} aria-label={fmt(value)}>
    <span aria-hidden="true" style={{ gridArea: '1 / 1', visibility: 'hidden' }}>{fmt(value)}</span>
    <span aria-hidden="true" style={{ gridArea: '1 / 1' }}>{fmt(n)}</span>
  </span>;
}
