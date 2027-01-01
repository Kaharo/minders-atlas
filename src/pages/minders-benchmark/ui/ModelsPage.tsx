import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { useLoad } from '@/shared/lib/useLoad';
import { useQueryParam } from '@/shared/lib/useQueryParam';
import { ROUTES } from '@/shared/config/routes';
import { families, modelById, models } from '@/entities/model';
import { benchApi, DOMAINS, formatMetric, METRICS, MODES, MODE_LABEL, NOT_TESTED, Scale, SCOPES, SCOPE_LABEL, type MetricKey, type Mode, type Scope } from '@/entities/minders-benchmark';
import { BenchPage, Choice } from './parts';
import s from './bench.module.css';

const MAX = 4;
// пока пользователь не выбрал сам, показываем по одной модели из трёх первых семейств реестра с закрытыми весами
const START = ['gpt', 'claude', 'gemini'].map(k => families.find(f => f.key === k)?.models[0]?.id).filter((x): x is string => !!x);

/** Сравнение моделей по одной метрике и каталог профилей. Общего рейтинга нет: порядок колонок задаёт пользователь. */
export function BenchModelsPage() {
  const { t, locale } = useLocale();
  const en = locale === 'en', li = en ? 1 : 0;
  const [ids, setIds] = useQueryParam('compare', START.join(','));
  const [metric, setMetric] = useQueryParam('metric', 'taskSuccessRate');
  const [scope, setScope] = useQueryParam('scope', 'model');
  const [mode, setMode] = useQueryParam('mode', 'baseline');
  const [q, setQ] = useState('');
  const picked = ids.split(',').filter(id => modelById(id)).slice(0, MAX);
  const cat = useLoad('mb:catalog', benchApi.catalog);
  const profiles = useLoad('mb:profiles:' + picked.join(','), () => Promise.all(picked.map(benchApi.profile)));
  const M = METRICS.find(m => m.key === metric) ?? METRICS[0];
  const tested = useMemo(() => new Set(cat.data?.experiments.filter(e => e.status !== 'invalid').map(e => e.model)), [cat.data]);
  const needle = q.trim().toLowerCase();
  const shown = families.map(f => ({ ...f, models: f.models.filter(m => !needle || (m.name + ' ' + f.orgName).toLowerCase().includes(needle)) })).filter(f => f.models.length);
  const toggle = (id: string) => setIds((picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id].slice(-MAX)).join(',') || START.join(','));
  const cell = (id: string, domain: string) => {
    const c = profiles.data?.find(p => p.model === id)?.cells.filter(x => x.domain === domain && x.scope === scope && x.mode === mode) ?? [];
    return c[0] ?? null; // эксперименты идут от новых к старым: первая ячейка — последняя проверенная версия
  };
  return (
    <BenchPage title={t('Модели', 'Model Profiles')} error={cat.error}>
      <h1 className={s.h1s}>{t('Сравнение моделей', 'Compare models')}</h1>
      <p className={s.lead}>{t('Выберите одну метрику и до четырёх моделей. Общего балла нет: модель, сильная в коде, может провалить видео.', 'Pick one metric and up to four models. There is no overall score: a model that is strong in code may fail at video.')}</p>
      <div className={s.controls}>
        <Choice label={t('Метрика', 'Metric')} value={M.key} options={METRICS.map(m => [m.key, m.label] as [MetricKey, string])} onChange={setMetric} />
        <Choice label={t('Уровень', 'Scope')} value={scope as Scope} options={SCOPES.map(x => [x, SCOPE_LABEL[x][li]] as [Scope, string])} onChange={setScope} />
        <Choice label={t('Режим', 'Mode')} value={mode as Mode} options={MODES.map(x => [x, MODE_LABEL[x]] as [Mode, string])} onChange={setMode} />
      </div>
      <p className={s.what}>{M.what[li]}</p>
      {profiles.error && <p className={s.note} role="alert">{profiles.error}</p>}
      <div className={s.scrollX}>
        <table className={`${s.table} ${s.compare}`}>
          <thead><tr><th>{t('Домен', 'Domain')}</th>{picked.map(id => <th key={id}><Link to={ROUTES.bench.model(id)}>{modelById(id)!.name}</Link><button type="button" onClick={() => toggle(id)} aria-label={t('Убрать ', 'Remove ') + modelById(id)!.name}>×</button></th>)}</tr></thead>
          <tbody>{DOMAINS.map(d => <tr key={d.id}><th scope="row">{d.title[locale]}</th>{picked.map(id => {
            const c = cell(id, d.id), v = c?.metrics[M.key] ?? null;
            return <td key={id}>{v == null ? <span className={s.nt}>{c ? '—' : NOT_TESTED}</span> : <span className={s.val}>{M.rate && <Scale value={v} bad={M.key === 'criticalFailureRate'} />}<b>{formatMetric(M.key, v, en)}</b><small>n={c!.metrics.runs} · {c!.modelVersion}</small></span>}</td>;
          })}</tr>)}</tbody>
        </table>
      </div>

      <section className={s.sec}>
        <h2 className={s.h2}>{t('Все профили', 'All profiles')}<span className={s.cnt}>{models.length}</span></h2>
        <div className={s.filters}><label className={s.search}><span className={s.sr}>{t('Поиск модели', 'Search models')}</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t('Модель или разработчик', 'Model or developer')} /></label></div>
        <div className={s.fams}>{shown.map(f => (
          <div key={f.key}><h3>{f.name}<span>{f.orgName}</span></h3><ul>{f.models.map(m => (
            <li key={m.id}><Link to={ROUTES.bench.model(m.id)}>{m.name}</Link>{tested.has(m.id) && <i className={s.keyOn} title={t('есть эксперименты', 'has experiments')} />}
              <button type="button" aria-pressed={picked.includes(m.id)} aria-label={(picked.includes(m.id) ? t('Убрать из сравнения: ', 'Remove from comparison: ') : t('Добавить к сравнению: ', 'Add to comparison: ')) + m.name} onClick={() => toggle(m.id)}>{picked.includes(m.id) ? '✓' : '+'}</button></li>
          ))}</ul></div>
        ))}</div>
        {!shown.length && <p className={s.note}>{t('Такой модели в реестре нет.', 'No such model in the registry.')}</p>}
      </section>
    </BenchPage>
  );
}
