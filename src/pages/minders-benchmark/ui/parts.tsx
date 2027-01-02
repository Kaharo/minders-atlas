import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { modelById } from '@/entities/model';
import { formatMetric, LEVEL_COLOR, LEVEL_LABEL, MODE_LABEL, NOT_TESTED, SCOPE_LABEL, STATUS_LABEL, type ExperimentSummary, type Level, type TestStatus } from '@/entities/minders-benchmark';
import { BenchmarkNav } from '@/widgets/benchmark-nav';
import s from './bench.module.css';

/** Каркас страницы: навигация раздела, заголовок вкладки, ширина. */
export function BenchPage({ title, loading, error, children }: { title: string; loading?: boolean; error?: string | null; children: ReactNode }) {
  const { t } = useLocale();
  useEffect(() => { document.title = title + ' · Minders Benchmark'; }, [title]);
  return (
    <div className={s.page}>
      <BenchmarkNav />
      <div className={s.wrap}>
        {error ? <p className={s.note} role="alert">{t('Не удалось загрузить данные: ', 'Could not load the data: ')}{error}</p> : loading ? <p className={s.note} aria-live="polite">{t('Загружаю…', 'Loading…')}</p> : children}
      </div>
    </div>
  );
}

export const LevelTag = ({ level }: { level: Level }) => { const { locale } = useLocale(); return <span className={s.level}><i style={{ background: LEVEL_COLOR[level] }} />{LEVEL_LABEL[level][locale === 'en' ? 1 : 0]}</span>; };
export const StatusTag = ({ status }: { status: TestStatus }) => <span className={`${s.status} ${s['st_' + status]}`}>{STATUS_LABEL[status]}</span>;
export const modelName = (id: string) => modelById(id)?.name ?? id;

/** Таблица экспериментов: используется на странице теста, модели и в общем списке. */
export function ExperimentTable({ items, hide }: { items: ExperimentSummary[]; hide?: 'test' | 'model' }) {
  const { t, locale, pick } = useLocale();
  const en = locale === 'en', li = en ? 1 : 0;
  return (
    <div className={s.scrollX}>
      <table className={s.table}>
        <thead><tr>
          <th>ID</th>{hide !== 'test' && <th>{t('Тест', 'Test')}</th>}{hide !== 'model' && <th>{t('Модель', 'Model')}</th>}<th>{t('Версия', 'Version')}</th><th>{t('Режим', 'Mode')}</th><th>{t('Уровень', 'Scope')}</th>
          <th className={s.num}>{t('Запуски', 'Runs')}</th><th className={s.num}>Success</th><th className={s.num}>Critical</th><th>{t('Дата', 'Date')}</th>
        </tr></thead>
        <tbody>{items.map(x => (
          <tr key={x.key}>
            <td><Link className={s.code} to={ROUTES.bench.experiment(x.key)}>{x.key}</Link></td>
            {hide !== 'test' && <td><Link to={ROUTES.bench.test(x.test.key)}>{pick(x.test.title)}</Link></td>}
            {hide !== 'model' && <td><Link to={ROUTES.bench.model(x.model)}>{modelName(x.model)}</Link></td>}
            <td className={s.code}>{x.modelVersion}</td><td>{MODE_LABEL[x.mode]}</td><td>{SCOPE_LABEL[x.scope][li]}</td>
            <td className={s.num}>{x.metrics.runs}</td><td className={s.num}>{x.status === 'invalid' ? t('недействителен', 'invalid') : formatMetric('taskSuccessRate', x.metrics.taskSuccessRate, en)}</td>
            <td className={s.num}>{x.status === 'invalid' ? '—' : formatMetric('criticalFailureRate', x.metrics.criticalFailureRate, en)}</td><td>{x.started}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export function NotTested({ children }: { children: ReactNode }) {
  return <div className={s.untested}><b>{NOT_TESTED}</b><p>{children}</p></div>;
}

/** Группа переключателей одного параметра */
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className={s.choice} role="group" aria-label={label}>
      <span>{label}</span>
      <div>{options.map(([v, l]) => <button key={v} type="button" aria-pressed={v === value} className={v === value ? s.choiceOn : undefined} onClick={() => onChange(v)}>{l}</button>)}</div>
    </div>
  );
}
