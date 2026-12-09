import { useEffect, useRef } from 'react';

/**
 * Поле точек на сетке знака Point Matrix (шаг по Y в 1.125 раза больше шага по X, цвета бренда).
 * Сам знак не перерисовывается: это фон из того же «зерна».
 * Точки дышат волной и растут у курсора. При prefers-reduced-motion рисуется один статичный кадр.
 */
const STOPS: [number, number, number][] = [[0x78, 0x51, 0xF4], [0x40, 0x5A, 0xF5], [0x23, 0x9D, 0xF0]];

function color(u: number) {
  const x = Math.min(0.999, Math.max(0, u)) * (STOPS.length - 1);
  const i = Math.floor(x), f = x - i, a = STOPS[i], b = STOPS[i + 1];
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
}

export function DotField({ className, pitch = 26, tone = 'light' }: { className?: string; pitch?: number; tone?: 'light' | 'dark' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, visible = true;
    const px = pitch, py = pitch * 1.125;
    const ptr = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const resize = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      if (still) draw(0);
    };
    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = time / 1000, cols = Math.ceil(w / px) + 1, rows = Math.ceil(h / py) + 1;
      ptr.x += (ptr.tx - ptr.x) * 0.12; ptr.y += (ptr.ty - ptr.y) * 0.12;
      const rMax = px * 0.36;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * px + px / 2, y = j * py + py / 2;
          const u = x / w, v = y / h;
          // Волна идёт по диагонали; плотность растёт к правому нижнему краю.
          const wave = still ? 0.5 + 0.5 * Math.sin(u * 7 + v * 5) : 0.5 + 0.5 * Math.sin(u * 7 + v * 5 - t * 0.9);
          const bias = Math.pow(Math.min(1, u * 0.9 + v * 0.45), 2.2);
          const dx = x - ptr.x, dy = y - ptr.y;
          const near = Math.exp(-(dx * dx + dy * dy) / (2 * 120 * 120));
          const s = Math.min(1, bias * (0.25 + 0.75 * wave) + near * 0.9);
          if (s < 0.06) continue;
          ctx.globalAlpha = tone === 'dark' ? 0.35 + 0.65 * s : 0.18 + 0.82 * s;
          ctx.fillStyle = color(u * 0.85 + v * 0.15);
          ctx.beginPath(); ctx.arc(x, y, Math.max(0.8, rMax * s), 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };
    const loop = (time: number) => { if (visible) draw(time); raf = requestAnimationFrame(loop); };
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); ptr.tx = e.clientX - r.left; ptr.ty = e.clientY - r.top; };
    const leave = () => { ptr.tx = -9999; ptr.ty = -9999; };
    const ro = new ResizeObserver(resize); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
    resize();
    if (!still) {
      raf = requestAnimationFrame(loop);
      window.addEventListener('pointermove', move, { passive: true });
      document.addEventListener('pointerleave', leave);
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
  }, [pitch, tone]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

/** Плавное появление блоков при прокрутке. Без анимации, если пользователь её отключил. */
export function useReveal(dep?: unknown) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-shown])'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      els.forEach(e => e.setAttribute('data-shown', '')); return;
    }
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.setAttribute('data-shown', ''); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  }, [dep]);
}
