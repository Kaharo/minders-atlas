import { Fragment } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { useLoad } from '@/shared/lib/useLoad';
import { useQueryParam } from '@/shared/lib/useQueryParam';
import { ROUTES } from '@/shared/config/routes';
import { modelById, ru, undisclosed } from '@/entities/model';
import { loadBenches, rankOf } from '@/entities/benchmark';
import { benchApi, DOMAINS, formatMetric, METRICS, MODES, MODE_LABEL, NOT_TESTED, SCOPES, SCOPE_LABEL, type Mode, type Scope } from '@/entities/minders-benchmark';
import { BenchPage, Choice, ExperimentTable, NotTested } from './parts';
import s from './bench.module.css';

/** Профиль модели: домены × метрики для выбранного уровня оценки и режима. Версии модели не смешиваются. */
export function BenchModelPage() {
  const { id = '' } = useParams();
  const { t, locale } = useLocale();
  const en = locale === 'en', li = en ? 1 : 0;
  const m = modelById(id);
  const [scope, setScope] = useQueryParam('scope', 'model');
  const [mode, setMode] = useQueryParam('mode', 'baseline');
  const p = useLoad('mb:profile:' + id, () => benchApi.profile(id), !!m);
  const ext = useLoad('benches', loadBenches);
  if (!m) return <BenchPage title={t('Модель', 'Model')} error={t('такой модели нет в реестре атласа', 'this model is not in the atlas registry')}>{null}</BenchPage>;
  const cells = p.data?.model === id ? p.data.cells.filter(c => c.scope === scope && c.mode === mode) : [];
  const val = (v: string | undefined) => (undisclosed(v) ? t('не раскрыто', 'undisclosed') : en ? v : ru(v!));
  const ranked = ext.data?.filter(b => rankOf(b, id)) ?? [];
  return (
    <BenchPage title={m.name} error={p.error}>
      <nav className={s.crumbs} aria-label={t('Путь', 'Breadcrumbs')}><Link to={ROUTES.bench.models}>{t('Модели', 'Models')}</Link><span>{m.orgName}</span></nav>
      <h1 className={s.h1}>{m.name}</h1>
      <dl className={s.meta}>
        <div><dt>{t('Разработчик', 'Developer')}</dt><dd>{m.orgName}, {en ? m.countryEn : m.countryRu}</dd></div>
        <div><dt>{t('Архитектура', 'Architecture')}</dt><dd>{val(m.arch.toLowerCase() === 'undisclosed' ? undefined : m.arch)}</dd></div>
        <div><dt>{t('Контекст', 'Context')}</dt><dd>{val(m.ctx)}</dd></div>
        <div><dt>{t('Эксперименты Minders', 'Minders experiments')}</dt><dd>{p.data?.experiments.length || NOT_TESTED}</dd></div>
        <div><dt>{t('Внешние бенчмарки', 'External benchmarks')}</dt><dd>{ranked.length ? ranked.map((b, i) => <Fragment key={b.key}>{i > 0 && ', '}<Link to={`${ROUTES.atlas('benchmarks', b.key)}?model=${id}`}>{b.title[locale] ?? b.title.en}</Link></Fragment>) : t('нет данных', 'no data')}</dd></div>
      </dl>
      <section className={s.sec}>
        <h2 className={s.h2}>{t('Профиль возможностей', 'Capability profile')}</h2>
        <div className={s.controls}>
          <Choice label={t('Уровень', 'Scope')} value={scope as Scope} options={SCOPES.map(x => [x, SCOPE_LABEL[x][li]] as [Scope, string])} onChange={setScope} />
          <Choice label={t('Режим', 'Mode')} value={mode as Mode} options={MODES.map(x => [x, MODE_LABEL[x]] as [Mode, string])} onChange={setMode} />
        </div>
        <div className={s.scrollX}>
          <table className={`${s.table} ${s.profile}`}>
            <thead><tr><th>{t('Домен', 'Domain')}</th>{METRICS.map(x => <th key={x.key} title={x.what[li]} className={s.num}>{x.label}</th>)}</tr></thead>
            <tbody>{DOMAINS.flatMap(d => {
              const own = cells.filter(c => c.domain === d.id);
              return own.length ? own.map(c => <tr key={d.id + c.modelVersion}><th scope="row">{d.title[locale]}<small>n={c.metrics.runs} · {c.modelVersion}</small></th>{METRICS.map(x => <td key={x.key} className={s.num}>{formatMetric(x.key, c.metrics[x.key], en)}</td>)}</tr>)
                : [<tr key={d.id}><th scope="row">{d.title[locale]}</th><td colSpan={METRICS.length} className={s.nt}>{NOT_TESTED}</td></tr>];
            })}</tbody>
          </table>
        </div>
      </section>
      <section className={s.sec}>
        <h2 className={s.h2}>{t('Эксперименты', 'Experiments')}</h2>
        {p.data?.experiments.length ? <ExperimentTable items={p.data.experiments} hide="model" /> : <NotTested>{t('С этой моделью ещё не было экспериментов Minders.', 'Minders has not run experiments with this model yet.')}</NotTested>}
      </section>
    </BenchPage>
  );
}
