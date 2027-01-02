import { useEffect, useState } from 'react';
import { useLocale } from '@/shared/i18n';

/** Кнопка «Копировать». Если буфер обмена закрыт (окно без фокуса, старый браузер), сообщает об этом, а не притворяется, что скопировала. */
export function CopyButton({ text, label, className }: { text: string; label?: string; className?: string }) {
  const { t } = useLocale();
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  useEffect(() => { if (state === 'idle') return; const id = window.setTimeout(() => setState('idle'), 2200); return () => window.clearTimeout(id); }, [state]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('done'); }
    catch {
      const a = document.createElement('textarea');
      a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
      setState(document.execCommand('copy') ? 'done' : 'error'); a.remove();
    }
  };
  return <button type="button" className={className} onClick={copy} aria-live="polite">{state === 'done' ? t('Скопировано', 'Copied') : state === 'error' ? t('Выделите текст вручную', 'Select the text manually') : label ?? t('Скопировать', 'Copy')}</button>;
}
