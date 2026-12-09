import { useEffect, useRef } from 'react';
import { ICONS, type IconName } from './icons';

/**
 * Разноцветные осколки слетаются в иконку и название продукта.
 * cycle — несколько слов по очереди (первый экран); одно слово собирается, когда блок виден.
 * При prefers-reduced-motion сразу показано первое слово целиком.
 */
export type ShardItem = { word: string; icon: IconName };
type Props = { items: ShardItem[]; tone?: 'light' | 'dark'; className?: string; label?: string };

// Цвета осколков: бренд плюс тёплые цвета из портрета, чтобы картинка была разноцветной.
export const MULTI = ['#7650F5', '#365CF5', '#239DE9', '#2BB3A8', '#F5B83D', '#F07A3A', '#E9456F', '#B04BD8'];
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

interface P { tx: number; ty: number; sx: number; sy: number; rot: number; size: number; color: string; delay: number; a: number }

export function ShardWord({ items, tone = 'dark', className, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = items.map(i => i.word + i.icon).join('|');
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, visible = false, idx = 0, t0 = 0, parts: P[] = [], target: HTMLCanvasElement | null = null;
    const cycle = items.length > 1;
    const ASM = 1700, HOLD = 2600, OUT = 900;

    const layout = (item: ShardItem) => {
      const off = document.createElement('canvas'); off.width = Math.max(1, Math.round(w)); off.height = Math.max(1, Math.round(h));
      const o = off.getContext('2d', { willReadFrequently: true })!;
      const fs = Math.min(h * 0.46, w / (item.word.length * 0.62 + 1.6));
      const is = fs * 1.05, gap = fs * 0.32;
      o.font = `700 ${fs}px "Inter Display", Inter, sans-serif`;
      const tw = o.measureText(item.word).width, total = is + gap + tw;
      const x0 = (w - total) / 2, cy = h / 2;
      const grad = o.createLinearGradient(x0, 0, x0 + total, 0);
      MULTI.forEach((c, i) => grad.addColorStop(i / (MULTI.length - 1), c));
      o.save(); o.translate(x0, cy - is / 2); o.scale(is / 24, is / 24);
      o.strokeStyle = grad; o.lineWidth = 2.1; o.lineCap = 'round'; o.lineJoin = 'round';
      o.strokeStyle = MULTI[1];
      const g2 = o.createLinearGradient(0, 0, 24, 24); MULTI.slice(0, 4).forEach((c, i) => g2.addColorStop(i / 3, c)); o.strokeStyle = g2;
      o.stroke(new Path2D(ICONS[item.icon])); o.restore();
      o.fillStyle = grad; o.textBaseline = 'middle'; o.letterSpacing = `${-0.04 * fs}px`;
      o.fillText(item.word, x0 + is + gap, cy + fs * 0.04);
      return off;
    };

    const build = (n: number) => {
      target = layout(items[n]);
      const o = target.getContext('2d', { willReadFrequently: true })!;
      const data = o.getImageData(0, 0, target.width, target.height).data;
      const step = Math.max(3, Math.round(Math.min(w, 1200) / 170)), r = rng(11 + n * 97);
      parts = [];
      const R = Math.hypot(w, h);
      for (let y = 0; y < target.height; y += step) for (let x = 0; x < target.width; x += step) {
        const k = (y * target.width + x) * 4;
        if (data[k + 3] < 120) continue;
        const ang = r() * Math.PI * 2, dist = R * (0.25 + r() * 0.6);
        parts.push({
          tx: x, ty: y, sx: x + Math.cos(ang) * dist, sy: y + Math.sin(ang) * dist * 0.7,
          rot: (r() - 0.5) * Math.PI * 3, size: step * (0.9 + r() * 0.9),
          color: r() < 0.35 ? MULTI[(r() * MULTI.length) | 0] : `rgb(${data[k]},${data[k + 1]},${data[k + 2]})`,
          delay: r() * 0.4, a: r() * Math.PI * 2
        });
      }
    };

    const draw = (k: number, fin: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        const e = ease(Math.min(1, Math.max(0, (k - p.delay) / (1 - p.delay))));
        if (e <= 0.001) continue;
        const x = p.sx + (p.tx - p.sx) * e, y = p.sy + (p.ty - p.sy) * e, rot = p.a + p.rot * (1 - e), s = p.size * (0.4 + 0.6 * e);
        ctx.globalAlpha = Math.min(1, e * 1.5) * (1 - fin * 0.85);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) { const a = rot + i * 2.094; const px = x + Math.cos(a) * s * 0.62, py = y + Math.sin(a) * s * 0.62; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
        ctx.closePath(); ctx.fill();
      }
      if (fin > 0 && target) { ctx.globalAlpha = fin; ctx.drawImage(target, 0, 0, w, h); }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      if (visible) {
        if (!t0) t0 = now;
        const t = now - t0;
        let k: number, fin: number;
        if (t < ASM) { k = t / ASM; fin = 0; }
        else if (!cycle || t < ASM + HOLD) { k = 1; fin = Math.min(1, (t - ASM) / 500); }
        else if (t < ASM + HOLD + OUT) { k = 1 - (t - ASM - HOLD) / OUT; fin = Math.max(0, 1 - (t - ASM - HOLD) / 250); }
        else { idx = (idx + 1) % items.length; build(idx); t0 = now; k = 0; fin = 0; }
        draw(k, fin);
        if (!cycle && t > ASM + 600) { cancelAnimationFrame(raf); return; }
      }
      raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width || !r.height) return;
      w = r.width; h = r.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      build(idx);
      if (still) draw(1, 1);
    };
    const ro = new ResizeObserver(resize); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.25 }); io.observe(cv);
    let cancelled = false;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (cancelled) return;
      resize();
      if (!still) raf = requestAnimationFrame(frame);
    });
    return () => { cancelled = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [key, tone]);
  return <canvas ref={ref} className={className} role="img" aria-label={label ?? items.map(i => i.word).join(', ')} />;
}
