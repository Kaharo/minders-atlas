import { useEffect, useState } from 'react';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { Icon } from '@/shared/ui/icons';
import s from './atlasWindow.module.css';

const EVENT = 'lab:open-atlas';
/** Открыть Atlas в окне поверх сайта. */
export const openAtlas = () => window.dispatchEvent(new Event(EVENT));
/** Страница показана внутри окна Atlas (во фрейме). */
export const isEmbedded = () => { try { return window.self !== window.top; } catch { return true; } };

/** Atlas как приложение в приложении: окно поверх сайта, можно развернуть на весь экран и закрыть крестиком. */
export function AtlasWindow() {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open]);
  if (!open) return null;
  return (
    <div className={s.veil} onClick={() => setOpen(false)}>
      <div className={`${s.win} ${full ? s.full : ''}`} role="dialog" aria-modal="true" aria-label="Atlas" onClick={e => e.stopPropagation()}>
        <div className={s.bar}>
          <span className={s.title}><Icon name="atlas" size={20} white /> atlas</span>
          <span className={s.sp} />
          <button type="button" className={s.btn} onClick={() => setFull(v => !v)} aria-label={full ? t('Свернуть в окно', 'Exit full screen') : t('На весь экран', 'Full screen')} title={full ? t('Свернуть в окно', 'Exit full screen') : t('На весь экран', 'Full screen')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {full ? <path d="M9 4v5H4 M15 4v5h5 M9 20v-5H4 M15 20v-5h5" /> : <path d="M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5" />}
            </svg>
          </button>
          <button type="button" className={s.btn} onClick={() => setOpen(false)} aria-label={t('Закрыть', 'Close')} title={t('Закрыть', 'Close')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l14 14 M19 5 5 19" /></svg>
          </button>
        </div>
        <iframe className={s.frame} src={ROUTES.request} title="minders atlas" />
      </div>
    </div>
  );
}
