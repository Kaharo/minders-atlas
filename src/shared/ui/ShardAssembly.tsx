import { useEffect, useRef } from 'react';

/**
 * Сборка из осколков: треугольники разлетелись, как отдельные миры, и по мере прокрутки
 * сходятся в одну картину. Источник — фото (цвет каждого треугольника берётся из него)
 * или градиент бренда с сеткой точек. При prefers-reduced-motion картинка сразу собрана.
 */
type Props = { track?: 'self' | 'section' | 'intro'; palette?: string[]; replay?: number; src?: string; alt?: string; className?: string; cols?: number; rows?: number; tone?: 'light' | 'dark' };

interface Tri { p: [number, number][]; cx: number; cy: number; color: string; ox: number; oy: number; rot: number; delay: number }

const BRAND: [number, number, number][] = [[0x76, 0x50, 0xF5], [0x36, 0x5C, 0xF5], [0x23, 0x9D, 0xE9]];
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixOf = (stops: [number, number, number][]) => (u: number) => {
  const x = Math.min(0.999, Math.max(0, u)) * (stops.length - 1), i = Math.floor(x), f = x - i, a = stops[i], b = stops[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
};
// Псевдослучайность с зерном: картинка одинаковая при каждой загрузке.
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const ease = (t: number) => 1 - Math.pow(1 - t, 4);

export function ShardAssembly({ track = 'self', palette, replay = 0, src, alt, className, cols = 9, rows = 11, tone = 'light' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, visible = false, t0 = 0, tris: Tri[] = [], img: HTMLImageElement | null = null, shown = -1;

    const mix = mixOf((palette ?? []).length > 1 ? palette!.map(hex) : BRAND);
    const build = () => {
      const r = rng(7 + replay * 31), pts: [number, number][][] = [];
      for (let j = 0; j <= rows; j++) {
        pts[j] = [];
        for (let i = 0; i <= cols; i++) {
          const edge = i === 0 || j === 0 || i === cols || j === rows;
          const jx = edge ? 0 : (r() - 0.5) * 0.7, jy = edge ? 0 : (r() - 0.5) * 0.7;
          pts[j][i] = [((i + jx) / cols) * w, ((j + jy) / rows) * h];
        }
      }
      let sample: ((x: number, y: number) => string) | null = null;
      if (img) {
        const off = document.createElement('canvas'); off.width = 64; off.height = Math.round(64 * h / w);
        const o = off.getContext('2d', { willReadFrequently: true })!;
        cover(o, img, off.width, off.height);
        const data = o.getImageData(0, 0, off.width, off.height).data;
        sample = (x, y) => {
          const px = Math.min(off.width - 1, Math.max(0, Math.floor(x / w * off.width))), py = Math.min(off.height - 1, Math.max(0, Math.floor(y / h * off.height)));
          const k = (py * off.width + px) * 4; return `rgb(${data[k]},${data[k + 1]},${data[k + 2]})`;
        };
      }
      tris = [];
      const R = Math.hypot(w, h);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = pts[j][i], b2 = pts[j][i + 1], c = pts[j + 1][i + 1], d = pts[j + 1][i];
        const pair: [number, number][][] = (i + j) % 2 ? [[a, b2, c], [a, c, d]] : [[a, b2, d], [b2, c, d]];
        for (const p of pair) {
          const cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3;
          let color: string;
          if (sample) color = sample(cx, cy);
          else {
            const [cr, cg, cb] = mix(cx / w * 0.65 + cy / h * 0.35 + (r() - 0.5) * 0.25), l = 0.75 + r() * 0.45;
            color = `rgb(${Math.min(255, cr * l) | 0},${Math.min(255, cg * l) | 0},${Math.min(255, cb * l) | 0})`;
          }
          const ang = Math.atan2(cy - h / 2, cx - w / 2) + (r() - 0.5) * 1.4, dist = R * (0.35 + r() * 0.7);
          tris.push({ p, cx, cy, color, ox: Math.cos(ang) * dist, oy: Math.sin(ang) * dist, rot: (r() - 0.5) * Math.PI * 1.6, delay: r() * 0.35 });
        }
      }
    };

    const progress = () => {
      if (still) return 1;
      // Первое появление: даже если блок уже на экране, картинка собирается за ~1,8 с.
      const intro = t0 ? Math.min(1, (performance.now() - t0) / 1800) : 0;
      return track === 'intro' ? intro : Math.min(intro, scrolled());
    };
    const scrolled = () => {
      const vh = window.innerHeight;
      // Внутри закреплённой колонки картинка стоит на месте, поэтому считаем по секции.
      if (track === 'section') { const sec = cv.closest('section'); if (sec) return Math.min(1, Math.max(0, (vh - sec.getBoundingClientRect().top) / (vh * 0.95))); }
      const r = cv.getBoundingClientRect();
      // 0 — верх картинки у нижнего края экрана, 1 — центр картинки чуть выше центра экрана.
      return Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.5 + r.height * 0.55)));
    };

    const draw = (pr: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const t of tris) {
        const k = ease(Math.min(1, Math.max(0, (pr - t.delay) / (1 - t.delay * 0.9))));
        if (k <= 0.001) continue;
        const inv = 1 - k, s = 0.35 + 0.65 * k, rot = t.rot * inv, cos = Math.cos(rot), sin = Math.sin(rot);
        const tx = t.cx + t.ox * inv, ty = t.cy + t.oy * inv;
        ctx.globalAlpha = Math.min(1, k * 1.6);
        ctx.fillStyle = t.color;
        ctx.beginPath();
        t.p.forEach(([x, y], n) => {
          const dx = (x - t.cx) * s, dy = (y - t.cy) * s;
          const X = tx + dx * cos - dy * sin, Y = ty + dx * sin + dy * cos;
          if (n) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
        });
        ctx.closePath(); ctx.fill();
        if (k < 0.999) { ctx.strokeStyle = t.color; ctx.lineWidth = 0.6; ctx.stroke(); }
      }
      // В конце поверх треугольников проявляется само изображение (или сетка точек бренда).
      const fin = Math.max(0, (pr - 0.9) / 0.1);
      ctx.globalAlpha = fin;
      if (img && fin > 0) cover(ctx, img, w, h);
      if (!img && fin > 0) {
        const px = Math.max(14, w / 22), py = px * 1.125;
        ctx.fillStyle = tone === 'dark' ? 'rgba(13,18,32,0.55)' : 'rgba(255,255,255,0.55)';
        for (let y = py / 2; y < h; y += py) for (let x = px / 2; x < w; x += px) { ctx.beginPath(); ctx.arc(x, y, px * 0.13, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width || !r.height) return;
      w = r.width; h = r.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      build(); shown = -1; draw(progress());
    };
    const loop = () => {
      if (visible && !t0) t0 = performance.now();
      if (visible) { const p = progress(); if (Math.abs(p - shown) > 0.0005) { draw(p); shown = p; } }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      const ro = new ResizeObserver(resize); ro.observe(cv);
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
      resize();
      if (!still) raf = requestAnimationFrame(loop);
      return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
    };
    let stop: (() => void) | undefined, dead = false;
    if (src) {
      img = new Image(); img.decoding = 'async'; img.src = src;
      img.onload = () => { if (!dead) stop = start(); };
    } else stop = start();
    return () => { dead = true; stop?.(); };
  }, [track, src, cols, rows, tone, replay, (palette ?? []).join()]);
  return <canvas ref={ref} className={className} role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true} />;
}

function cover(c: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = img.naturalWidth * s, ih = img.naturalHeight * s;
  c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
}
