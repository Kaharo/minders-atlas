import { useEffect, useRef } from 'react';

/**
 * Сборка из осколков: треугольники разлетелись, как отдельные миры, и по мере прокрутки
 * сходятся в одну картину. Осколки разного размера, как в мозаике: крупные встают первыми,
 * мелкие заполняют промежутки. Собранная цветная мозаика мягко переливается и отзывается на курсор. Источник — фото (цвет каждого треугольника берётся из него)
 * или градиент бренда с сеткой точек. При prefers-reduced-motion картинка сразу собрана.
 */
type Props = { track?: 'self' | 'section' | 'intro'; palette?: string[]; replay?: number; src?: string; alt?: string; className?: string; cols?: number; rows?: number; tone?: 'light' | 'dark' };

type Pt = [number, number];
interface Tri { p: Pt[]; cx: number; cy: number; color: string; rgb: [number, number, number] | null; ox: number; oy: number; rot: number; delay: number; ph: number }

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
    let w = 0, h = 0, raf = 0, visible = false, t0 = 0, tris: Tri[] = [], img: HTMLImageElement | null = null, shown = -1, last = 0;
    const ptr = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    const mix = mixOf((palette ?? []).length > 1 ? palette!.map(hex) : BRAND);
    const build = () => {
      // Крупная сетка, затем каждый треугольник случайно дробится: получаются куски разного размера.
      const r = rng(7 + replay * 31), pts: Pt[][] = [];
      const gc = Math.max(3, Math.round(cols * 0.5)), gr = Math.max(3, Math.round(rows * 0.5));
      for (let j = 0; j <= gr; j++) {
        pts[j] = [];
        for (let i = 0; i <= gc; i++) {
          const edge = i === 0 || j === 0 || i === gc || j === gr;
          const jx = edge ? 0 : (r() - 0.5) * 0.6, jy = edge ? 0 : (r() - 0.5) * 0.6;
          pts[j][i] = [((i + jx) / gc) * w, ((j + jy) / gr) * h];
        }
      }
      const pieces: Pt[][] = [];
      const split = (t: Pt[], depth: number) => {
        // Ближе к центру дробим чаще: там деталей больше.
        const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3;
        const mid = 1 - Math.min(1, Math.hypot(cx / w - 0.5, cy / h - 0.5) * 1.6);
        if (depth >= 4 || r() > [0.9, 0.62, 0.42, 0.24][depth] + mid * 0.18) { pieces.push(t); return; }
        let k = 0, best = 0;
        for (let n = 0; n < 3; n++) { const a = t[n], b = t[(n + 1) % 3], len = Math.hypot(a[0] - b[0], a[1] - b[1]); if (len > best) { best = len; k = n; } }
        const a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], f = 0.36 + r() * 0.28;
        const m: Pt = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
        split([a, m, c], depth + 1); split([m, b, c], depth + 1);
      };
      for (let j = 0; j < gr; j++) for (let i = 0; i < gc; i++) {
        const a = pts[j][i], b2 = pts[j][i + 1], c = pts[j + 1][i + 1], d = pts[j + 1][i];
        if ((i + j) % 2) { split([a, b2, c], 0); split([a, c, d], 0); } else { split([a, b2, d], 0); split([b2, c, d], 0); }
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
      const sizeOf = (p: Pt[]) => Math.sqrt(Math.abs((p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1])) / 2);
      const maxSize = Math.max(1, ...pieces.map(sizeOf));
      for (const p of pieces) {
        const cx = (p[0][0] + p[1][0] + p[2][0]) / 3, cy = (p[0][1] + p[1][1] + p[2][1]) / 3;
        let color: string, rgb: [number, number, number] | null = null;
        if (sample) color = sample(cx, cy);
        else {
          const [cr, cg, cb] = mix(cx / w * 0.65 + cy / h * 0.35 + (r() - 0.5) * 0.25), l = 0.75 + r() * 0.45;
          rgb = [Math.min(255, cr * l), Math.min(255, cg * l), Math.min(255, cb * l)];
          color = `rgb(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0})`;
        }
        const ang = Math.atan2(cy - h / 2, cx - w / 2) + (r() - 0.5) * 1.4, dist = R * (0.35 + r() * 0.7);
        // Крупные куски приходят первыми, мелкие позже.
        const delay = (1 - sizeOf(p) / maxSize) * 0.3 + r() * 0.12;
        tris.push({ p, cx, cy, color, rgb, ox: Math.cos(ang) * dist, oy: Math.sin(ang) * dist, rot: (r() - 0.5) * Math.PI * 1.6, delay, ph: r() * Math.PI * 2 });
      }
      tris.sort((a, b) => a.delay - b.delay);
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
      // 0 — верх картинки у нижнего края экрана, 1 — картинка почти целиком на экране.
      return Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.1 + r.height * 0.9)));
    };

    const draw = (pr: number, time = 0) => {
      ctx.clearRect(0, 0, w, h);
      // Собранная мозаика живёт: по ней идёт мягкая волна света, у курсора куски светлеют.
      const live = !img && !still && pr >= 0.999, sec = time / 1000;
      if (live) { ptr.x += (ptr.tx - ptr.x) * 0.1; ptr.y += (ptr.ty - ptr.y) * 0.1; }
      for (const t of tris) {
        const k = ease(Math.min(1, Math.max(0, (pr - t.delay) / (1 - t.delay * 0.9))));
        if (k <= 0.001) continue;
        const inv = 1 - k, s = 0.35 + 0.65 * k, rot = t.rot * inv, cos = Math.cos(rot), sin = Math.sin(rot);
        const tx = t.cx + t.ox * inv, ty = t.cy + t.oy * inv;
        ctx.globalAlpha = Math.min(1, k * 1.6);
        let fill = t.color;
        if (live && t.rgb) {
          const dx = t.cx - ptr.x, dy = t.cy - ptr.y, near = Math.exp(-(dx * dx + dy * dy) / (2 * 90 * 90));
          const l = 1 + 0.11 * Math.sin(sec * 0.9 - (t.cx / w) * 4.2 - (t.cy / h) * 2.6 + t.ph * 0.5) + near * 0.32;
          fill = `rgb(${Math.min(255, t.rgb[0] * l) | 0},${Math.min(255, t.rgb[1] * l) | 0},${Math.min(255, t.rgb[2] * l) | 0})`;
        }
        ctx.fillStyle = fill;
        ctx.beginPath();
        t.p.forEach(([x, y], n) => {
          const dx = (x - t.cx) * s, dy = (y - t.cy) * s;
          const X = tx + dx * cos - dy * sin, Y = ty + dx * sin + dy * cos;
          if (n) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
        });
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = fill; ctx.lineWidth = 0.7; ctx.lineJoin = 'round'; ctx.stroke();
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
    const loop = (time: number) => {
      if (visible && !t0) t0 = performance.now();
      if (visible) {
        const p = progress();
        if (Math.abs(p - shown) > 0.0005) { draw(p, time); shown = p; last = time; }
        else if (!img && p >= 0.999 && time - last > 33) { draw(p, time); last = time; }
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      const ro = new ResizeObserver(resize); ro.observe(cv);
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
      const move = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); ptr.tx = e.clientX - b.left; ptr.ty = e.clientY - b.top; };
      resize();
      if (!still) { raf = requestAnimationFrame(loop); if (!img) window.addEventListener('pointermove', move, { passive: true }); }
      return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); };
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
