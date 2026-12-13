import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '@/shared/i18n';
import { BLOCKS, BLOCK_BY_ID, type BlockId } from '@/entities/term';
import { dateLabel, SECTION_L, type AtlasEntry, type Section } from '@/entities/atlas-entry';
import s from './AtlasMatrix.module.css';

interface Props {
  section: Section; entries: AtlasEntry[]; ready: boolean;
  selected: string | null; onPick: (key: string) => void;
  zone: string; onZone: (z: string | null) => void; onHoverZone?: (z: string | null) => void;
  /** внутренняя ширина панели: от неё считается, сколько квадратов помещается в ряд */
  width: number; className?: string;
}

const ROWS = 5, SQ = 11, GAP = 3;
const Q_LABEL: [string, string][] = [['янв', 'Jan'], ['апр', 'Apr'], ['июл', 'Jul'], ['окт', 'Oct']];
const colorOf = (e: AtlasEntry) => BLOCK_BY_ID[e.domain.domain as BlockId]?.color ?? '#6366f1';

/**
 * Матрица раздела: каждый квадрат — одна запись, цвет — блок харнесса.
 * Датированные разделы: строки — годы, колонки — кварталы, внутри ячейки записи идут сверху вниз и после пяти переходят в следующий столбец.
 * Глоссарий (у половины терминов нет даты): группы по блокам, термины по алфавиту.
 * При входе в раздел квадраты прилетают из своих блоков на схеме справа.
 */
export function AtlasMatrix({ section, entries, ready, selected, onPick, zone, onZone, onHoverZone, width, className }: Props) {
  const { t, locale, pick } = useLocale();
  const li = locale === 'en' ? 1 : 0;
  const root = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState('');
  const [tip, setTip] = useState<{ x: number; y: number; e: AtlasEntry } | null>(null);
  const byBlock = section === 'glossary';
  const needle = q.trim().toLowerCase();
  const hit = (e: AtlasEntry) => !needle || (e.title.ru ?? '').toLowerCase().includes(needle) || (e.title.en ?? '').toLowerCase().includes(needle) || e.aliases.some(a => a.toLowerCase().includes(needle));
  const found = useMemo(() => (needle ? entries.filter(hit).slice(0, 7) : []), [entries, needle]); // eslint-disable-line react-hooks/exhaustive-deps
  const counts = useMemo(() => { const c: Record<string, number> = {}; entries.forEach(e => { c[e.domain.domain] = (c[e.domain.domain] ?? 0) + 1; }); return c; }, [entries]);

  const years = useMemo(() => {
    if (byBlock || !entries.length) return null;
    const dated = entries.filter(e => e.date), ys = dated.map(e => e.date!.year), hi = Math.max(...ys), lo = Math.min(...ys);
    const list = hi - lo > 7 ? [...new Set(ys)].sort((a, b) => b - a) : Array.from({ length: hi - lo + 1 }, (_, i) => hi - i);
    const cell = (y: number, k: number) => dated.filter(e => e.date!.year === y && Math.floor(((e.date!.month ?? 1) - 1) / 3) === k).sort((a, b) => a.date!.ym.localeCompare(b.date!.ym));
    const rows = list.map(y => ({ y, cells: [0, 1, 2, 3].map(k => cell(y, k)) }));
    const cols = [0, 1, 2, 3].map(k => Math.max(2, ...rows.map(r => Math.ceil(r.cells[k].length / ROWS))));
    return { rows, cols };
  }, [entries, byBlock]);

  const groups = useMemo(() => {
    if (!byBlock) return null;
    const fit = Math.max(8, Math.floor((width + GAP) / (SQ + GAP)));
    return BLOCKS.filter(b => counts[b.id]).map(b => {
      const items = entries.filter(e => e.domain.domain === b.id).sort((a, c) => pick(a.title).localeCompare(pick(c.title), locale));
      const rows = Math.max(1, Math.ceil(items.length / fit));
      return { b, items, rows, pad: rows * Math.ceil(items.length / rows) - items.length };
    });
  }, [entries, byBlock, counts, width, pick, locale]);

  // вход в раздел: квадраты вылетают из блоков схемы и садятся на свои места
  useLayoutEffect(() => {
    const el = root.current; if (!el || !ready) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.querySelector<HTMLCanvasElement>('canvas[data-blocks]');
    const from: Record<string, [number, number]> = {};
    if (cv) { const r = cv.getBoundingClientRect(); (cv.dataset.blocks ?? '').split(';').forEach(p => { const [k, xy] = p.split(':'); if (xy) { const [x, y] = xy.split(',').map(Number); from[k] = [r.left + x, r.top + y]; } }); }
    const sq = [...el.querySelectorAll<HTMLElement>('[data-d]')];
    const step = Math.min(34, 1100 / Math.max(1, sq.length)), DUR = 1700, D0 = 320;
    // летят копии в слое поверх страницы (панель обрезала бы их): точка отделяется от своего блока, по дуге перетекает влево и вырастает в квадрат
    const layer = document.createElement('div');
    layer.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden';
    document.body.appendChild(layer);
    let last = 0;
    sq.forEach((n, i) => {
      const r = n.getBoundingClientRect(), d = n.dataset.d!, f = from[d] ?? [r.left + 520, r.top], sp = d === 'd_models' ? 150 : 70;
      const dx = f[0] - r.left + ((i * 37) % sp - sp / 2), dy = f[1] - r.top + ((i * 53) % sp - sp / 2), delay = D0 + i * step;
      const ox = document.createElement('i'), oy = document.createElement('i');
      ox.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      oy.style.cssText = `position:absolute;inset:0;border-radius:2.5px;background:${n.style.background}`;
      ox.appendChild(oy); layer.appendChild(ox);
      // X и Y идут с разным ходом, поэтому путь получается дугой, без изломов
      ox.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: DUR, delay, easing: 'cubic-bezier(0.55, 0, 0.15, 1)', fill: 'both' });
      oy.animate([{ transform: `translateY(${dy}px) scale(0.3)`, opacity: 0, borderRadius: '50%' }, { opacity: 0.9, offset: 0.16 }, { borderRadius: '50%', offset: 0.6 }, { transform: 'none', opacity: 0.85, borderRadius: '2.5px' }], { duration: DUR, delay, easing: 'cubic-bezier(0.3, 0, 0.3, 1)', fill: 'both' });
      n.animate([{ opacity: 0 }, { opacity: 0, offset: 0.999 }, { opacity: 0.82 }], { duration: delay + DUR, fill: 'backwards' });
      const t0 = window.setTimeout(() => ox.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }), delay + DUR);
      void t0; last = Math.max(last, delay + DUR + 260);
    });
    [...el.querySelectorAll<HTMLElement>('[data-e]')].forEach((n, i) => n.animate([{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 120 + i * 2.2, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'backwards' }));
    const tm = window.setTimeout(() => layer.remove(), last + 60);
    return () => { window.clearTimeout(tm); layer.remove(); };
  }, [section, ready]);

  const sqEl = (e: AtlasEntry) => {
    const on = e.key === selected, off = (!!zone && e.domain.domain !== zone) || (!!needle && !hit(e));
    return (
      <button key={e.key} type="button" data-d={e.domain.domain} className={`${s.sq} ${on ? s.on : ''} ${off ? s.off : ''} ${selected && !on ? s.rest : ''}`} style={{ background: colorOf(e), color: colorOf(e) }}
        aria-label={pick(e.title)} aria-pressed={on} onClick={() => { setTip(null); onPick(e.key); }}
        onMouseEnter={ev => { const r = ev.currentTarget.getBoundingClientRect(), p = root.current!.getBoundingClientRect(); if (!on) setTip({ x: r.left - p.left + r.width / 2, y: r.top - p.top, e }); onHoverZone?.(e.domain.domain); }}
        onMouseLeave={() => { setTip(null); onHoverZone?.(null); }} />
    );
  };
  const empty = (n: number, k: string) => Array.from({ length: Math.max(0, n) }, (_, i) => <i key={k + i} data-e="" className={s.e} />);
  const L = SECTION_L[section];

  return (
    <div ref={root} className={`${s.panel} ${className ?? ''}`}>
      <div className={s.head}><b>{L.points[li]}</b><span>{entries.length}</span></div>
      {byBlock && (
        <div className={s.find}>
          <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && found[0]) onPick(found[0].key); }} placeholder={t('Найти термин', 'Find a term')} aria-label={t('Найти термин', 'Find a term')} />
          {found.length > 0 && <div className={s.found}>{found.map(e => <button key={e.key} type="button" onClick={() => onPick(e.key)}><i style={{ background: colorOf(e) }} />{pick(e.title)}</button>)}</div>}
          {needle && !found.length && <div className={s.none}>{t('Такого термина пока нет.', 'No such term yet.')}</div>}
        </div>
      )}
      <div className={s.scroll}>
        {years && (
          <div className={s.mx} style={{ gridTemplateColumns: `34px ${years.cols.map(c => c * (SQ + GAP) - GAP + 'px').join(' ')}` }}>
            <span />{Q_LABEL.map(l => <span key={l[1]} className={s.ql}>{l[li]}</span>)}
            {years.rows.map(r => [
              <span key={r.y} className={s.yl}>{r.y}</span>,
              ...r.cells.map((c, k) => <div key={r.y + ':' + k} className={s.q} style={{ gridTemplateRows: `repeat(${ROWS}, ${SQ}px)` }}>{c.map(sqEl)}{empty(years.cols[k] * ROWS - c.length, 'e')}</div>)
            ])}
          </div>
        )}
        {groups?.map(g => (
          <div key={g.b.id} className={s.grp}>
            <button type="button" className={s.gl} style={{ color: g.b.color }} onClick={() => onZone(zone === g.b.id ? null : g.b.id)}>{g.b.label[li]}<span>{g.items.length}</span></button>
            <div className={s.q} style={{ gridTemplateRows: `repeat(${g.rows}, ${SQ}px)` }}>{g.items.map(sqEl)}{empty(g.pad, 'e')}</div>
          </div>
        ))}
      </div>
      {!byBlock && (
        <div className={s.legend}>
          {BLOCKS.filter(b => counts[b.id]).map(b => <button key={b.id} type="button" className={zone && zone !== b.id ? s.lo : ''} onClick={() => onZone(zone === b.id ? null : b.id)} onMouseEnter={() => onHoverZone?.(b.id)} onMouseLeave={() => onHoverZone?.(null)}><i style={{ background: b.color }} />{b.label[li]}<span>{counts[b.id]}</span></button>)}
        </div>
      )}
      {tip && <div className={s.tip} style={{ left: Math.max(96, Math.min(tip.x, (root.current?.clientWidth ?? 300) - 96)), top: tip.y }}><b>{pick(tip.e.title)}</b>{tip.e.date && <span>{dateLabel(tip.e.date, li === 1)}</span>}</div>}
    </div>
  );
}
