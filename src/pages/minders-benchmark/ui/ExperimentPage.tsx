import { Link, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { useLoad } from '@/shared/lib/useLoad';
import { ROUTES } from '@/shared/config/routes';
import { benchApi, formatMetric, METRICS, MODE_LABEL, SCOPE_LABEL } from '@/entities/minders-benchmark';
import { CopyButton } from '@/features/copy-text';
import { BenchPage, modelName } from './parts';
import s from './bench.module.css';

/** Запись эксперимента: условия, метрики, каждый запуск с ответом. */
export function BenchExperimentPage() {
  const { key = '' } = useParams();
  const { t, locale, pick } = useLocale();
  const en = locale === 'en', li = en ? 1 : 0;
  const rec = useLoad('mb:exp:' + key, () => benchApi.experiment(key));
  const cat = useLoad('mb:catalog', benchApi.catalog);
  const x = rec.data?.key === key ? rec.data : null;
  const mech = (k: string) => { const m = cat.data?.mechanisms.find(y => y.key === k); return m ? pick(m.title) : k; };
  const outcome = { pass: t('успех', 'pass'), fail: t('провал', 'fail'), error: t('сбой стенда', 'harness error') };
  const plain = (o: Record<string, unknown>) => Object.entries(o).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join('\n');
  const ci = x?.metrics.successInterval;
  return (
    <BenchPage title={key} loading={!x} error={rec.error}>
      {x && <article>
        <nav className={s.crumbs} aria-label={t('Путь', 'Breadcrumbs')}><Link to={ROUTES.bench.experiments}>{t('Эксперименты', 'Experiments')}</Link><Link to={ROUTES.bench.test(x.test.key)}>{pick(x.test.title)}</Link></nav>
        <h1 className={s.h1s}>{modelName(x.model)}, {pick(x.test.title)}</h1>
        {x.status === 'invalid' && <p className={s.lead}>{t('Эксперимент признан недействительным и не входит в профили.', 'This experiment was ruled invalid and is excluded from profiles.')}</p>}
        <dl className={s.meta}>
          <div><dt>ID</dt><dd className={s.code}>{x.key}</dd></div>
          <div><dt>{t('Модель', 'Model')}</dt><dd><Link to={ROUTES.bench.model(x.model)}>{modelName(x.model)}</Link></dd></div>
          <div><dt>{t('Версия модели', 'Model version')}</dt><dd className={s.code}>{x.modelVersion}</dd></div>
          <div><dt>{t('Версия теста', 'Test version')}</dt><dd>{x.testVersion}</dd></div>
          <div><dt>{t('Режим', 'Mode')}</dt><dd>{MODE_LABEL[x.mode]}</dd></div>
          <div><dt>{t('Уровень', 'Scope')}</dt><dd>{SCOPE_LABEL[x.scope][li]}</dd></div>
          <div><dt>{t('Дата', 'Date')}</dt><dd>{x.started}</dd></div>
          <div><dt>{t('Оценивал', 'Evaluator')}</dt><dd>{x.detail.evaluator}</dd></div>
        </dl>
        <section className={s.sec}>
          <h2 className={s.h2}>{t('Метрики', 'Metrics')}</h2>
          <dl className={s.metrics}>{METRICS.map(m => <div key={m.key}><dt>{m.label}</dt><dd>{formatMetric(m.key, x.metrics[m.key], en)}</dd>{m.key === 'taskSuccessRate' && ci && <small>{t('95% интервал', '95% interval')}: {Math.round(ci[0] * 100)}–{Math.round(ci[1] * 100)}%</small>}</div>)}</dl>
          <p className={s.note}>{t('Запусков в расчёте', 'Runs counted')}: {x.metrics.runs}. {x.metrics.errors > 0 && <>{t('Сбои стенда, не вошли в метрики', 'Harness errors, excluded')}: {x.metrics.errors}.</>}</p>
        </section>
        <section className={s.prompt}>
          <header><h2>{t('Отправленный промпт', 'Prompt as sent')}</h2><CopyButton text={x.detail.prompt} className={s.copy} /></header>
          <pre>{x.detail.prompt}</pre>
        </section>
        <section className={s.block}><h2>{t('Параметры', 'Parameters')}</h2><div><pre className={s.pre}>{plain(x.detail.params)}</pre></div></section>
        {x.detail.system && <section className={s.block}><h2>{t('AI-система', 'AI system')}</h2><div><pre className={s.pre}>{plain(x.detail.system)}</pre></div></section>}
        {x.detail.deviations && <section className={s.block}><h2>{t('Отклонения от протокола', 'Protocol deviations')}</h2><div><p>{pick(x.detail.deviations)}</p></div></section>}
        {x.detail.notes && <section className={s.block}><h2>{t('Выводы', 'Findings')}</h2><div><p>{pick(x.detail.notes)}</p></div></section>}
        <section className={s.sec}>
          <h2 className={s.h2}>{t('Запуски', 'Runs')}<span className={s.cnt}>{x.runs.length}</span></h2>
          <div className={s.runs}>{x.runs.map(r => (
            <details key={r.n} className={s.mat}>
              <summary><span>{r.n}. {outcome[r.outcome]}{r.critical && <em>{t('критическая ошибка', 'critical failure')}</em>}</span><small>{[r.quality != null && `${r.quality}/100`, r.latencyMs != null && formatMetric('latencyP50', r.latencyMs, en), r.costUsd != null && formatMetric('costPerSuccess', r.costUsd, en), r.variant].filter(Boolean).join(' · ')}</small></summary>
              {r.failures.length > 0 && <p>{t('Механизм отказа', 'Failure mechanism')}: {r.failures.map((f, i) => <span key={f}>{i > 0 && ', '}<Link to={`${ROUTES.bench.root}?m=${f}#chain`}>{mech(f)}</Link></span>)}</p>}
              {r.note && <p>{r.note}</p>}
              {r.output && (/^https:\/\/\S+$/.test(r.output) ? <p><a href={r.output} target="_blank" rel="noopener">{t('Открыть результат', 'Open the output')} ↗</a></p> : <pre className={s.pre}>{r.output}</pre>)}
            </details>
          ))}</div>
        </section>
      </article>}
    </BenchPage>
  );
}
