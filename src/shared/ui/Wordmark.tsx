import s from './wordmark.module.css';

/**
 * Логотип minders: знак Point Matrix (исходная «m», промежутки между ножками выровнены)
 * высотой со строчные буквы, затем живой текст. Размер задаётся font-size родителя.
 */
export function Wordmark({ second = 'lab', className }: { second?: string; className?: string }) {
  return (
    <span className={`${s.wm} ${className ?? ''}`} role="img" aria-label={`minders ${second}`}>
      <img src="/brand/minders-mark.svg" alt="" aria-hidden="true" className={s.mark} />
      <span aria-hidden="true" className={s.text}>minders <span className={s.grad}>{second}</span></span>
    </span>
  );
}
