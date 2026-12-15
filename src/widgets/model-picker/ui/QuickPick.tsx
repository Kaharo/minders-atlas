import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '@/shared/i18n';
import { families, modelById, ru, type ModelInfo } from '@/entities/model';
import s from './QuickPick.module.css';

const KEY = 'atlas.recentModels';
const readRecent = (): string[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } };
/** Запоминает выбранную модель, чтобы в следующий раз она была под рукой. */
export const rememberModel = (id: string) => { try { localStorage.setItem(KEY, JSON.stringify([id, ...readRecent().filter(x => x !== id)].slice(0, 6))); } catch { /* хранилище недоступно */ } };

/** Быстрый выбор модели: строка поиска, недавние и весь список по семействам; стрелки и Enter. */
export function QuickPick({ current, onPick, onClose, onAll, onCard, style }: { current: string; onPick: (id: string) => void; onClose: () => void; onAll: () => void; onCard?: () => void; style?: React.CSSProperties }) {
  const { t } = useLocale();
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const box = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  const groups = useMemo(() => {
    const qq = q.trim().toLowerCase(), out: { name: string; ms: ModelInfo[] }[] = [];
    if (!qq) { const rec = readRecent().filter(id => id !== current).map(id => modelById(id)).filter((x): x is ModelInfo => !!x); if (rec.length) out.push({ name: t('Недавние', 'Recent'), ms: rec }); }
    families.forEach(f => { const ms = f.models.filter(x => !qq || (x.name + ' ' + x.ver + ' ' + f.name + ' ' + f.orgName).toLowerCase().includes(qq)); if (ms.length) out.push({ name: f.name === f.orgName ? f.name : f.name + ' · ' + f.orgName, ms }); });
    return out;
  }, [q, current, t]);
  const flat = useMemo(() => groups.flatMap(g => g.ms), [groups]);
  useEffect(() => { setAt(0); }, [q]);
  useEffect(() => { list.current?.querySelector('[data-act="1"]')?.scrollIntoView({ block: 'nearest' }); }, [at]);
  useEffect(() => {
    const down = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) onClose(); };
    const id = window.setTimeout(() => window.addEventListener('pointerdown', down), 0);
    return () => { window.clearTimeout(id); window.removeEventListener('pointerdown', down); };
  }, [onClose]);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt(v => Math.min(flat.length - 1, v + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAt(v => Math.max(0, v - 1)); }
    else if (e.key === 'Enter') { const m = flat[at]; if (m) onPick(m.id); }
    else if (e.key === 'Escape') onClose();
  };
  let n = -1;
  return (
    <div ref={box} className={s.pop} style={style} role="dialog" aria-label={t('Выбор модели', 'Choose a model')}>
      <input className={s.q} autoFocus value={q} onChange={e => setQ(e.target.value)} onKeyDown={onKey} placeholder={t('Название модели или компании', 'Model or company name')} />
      <div className={s.list} ref={list}>
        {!flat.length && <div className={s.empty}>{t('Такой модели нет.', 'No such model.')}</div>}
        {groups.map(g => (
          <div key={g.name}>
            <div className={s.grp}>{g.name}</div>
            {g.ms.map(x => { n++; const i = n, on = i === at; return (
              <button key={g.name + x.id} type="button" data-act={on ? '1' : undefined} className={`${s.m} ${on ? s.act : ''} ${x.id === current ? s.cur : ''}`} onMouseEnter={() => setAt(i)} onClick={() => onPick(x.id)}>
                {x.name}<i>{ru(x.par)}</i>
              </button>
            ); })}
          </div>
        ))}
      </div>
      <div className={s.foot}>
        {onCard ? <button type="button" className={s.link} onClick={onCard}>{t('О модели', 'About the model')}</button> : <span />}
        <button type="button" className={s.link} onClick={onAll}>{t('Все модели и фильтры', 'All models and filters')}</button>
      </div>
    </div>
  );
}
