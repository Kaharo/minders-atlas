import s from './Scale.module.css';

/** Доля десятью точками Point Matrix: одна точка — 10%. Состояния только «вкл» и «выкл». */
export function Scale({ value, bad }: { value: number | null; bad?: boolean }) {
  const on = value == null ? 0 : Math.round(value * 10);
  return <span className={s.row} aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < on ? (bad ? s.bad : s.on) : undefined} />)}</span>;
}
