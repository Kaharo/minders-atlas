import { Link, NavLink } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import s from './benchmarkNav.module.css';

/** Переключатель двух направлений раздела Benchmarks. */
export function BenchmarkSwitch({ current }: { current: 'external' | 'minders' }) {
  const { t } = useLocale();
  return (
    <div className={s.switch} role="group" aria-label={t('Направление бенчмарков', 'Benchmark direction')}>
      <Link to={ROUTES.atlas('benchmarks')} className={current === 'external' ? s.on : undefined} aria-current={current === 'external' ? 'true' : undefined}>{t('Внешние', 'External')}</Link>
      <Link to={ROUTES.bench.root} className={current === 'minders' ? s.on : undefined} aria-current={current === 'minders' ? 'true' : undefined}>Minders Benchmark</Link>
    </div>
  );
}

/** Строка разделов Minders Benchmark. */
export function BenchmarkNav() {
  const { t } = useLocale();
  const tabs: [string, string, boolean?][] = [
    [ROUTES.bench.root, t('Обзор', 'Overview'), true], [ROUTES.bench.tests, t('Тесты', 'Test Library')], [ROUTES.bench.models, t('Модели', 'Model Profiles')],
    [ROUTES.bench.experiments, t('Эксперименты', 'Experiments')], [ROUTES.bench.methodology, t('Методология', 'Methodology')]
  ];
  return (
    <div className={s.nav}>
      <div className={s.in}>
        <BenchmarkSwitch current="minders" />
        <nav className={s.tabs} aria-label="Minders Benchmark">
          {tabs.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? s.tabOn : undefined)}>{label}</NavLink>)}
        </nav>
      </div>
    </div>
  );
}
