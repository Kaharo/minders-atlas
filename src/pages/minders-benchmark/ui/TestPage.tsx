import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { useLoad } from '@/shared/lib/useLoad';
import { ROUTES } from '@/shared/config/routes';
import { benchApi, domainById, METHOD_LABEL, NOT_TESTED, TASK_LABEL, type Material, type Ref } from '@/entities/minders-benchmark';
import { CopyButton } from '@/features/copy-text';
import { EvidenceChain } from '@/widgets/evidence-chain';
import { BenchPage, ExperimentTable, LevelTag, NotTested, StatusTag } from './parts';
import s from './bench.module.css';

const Block = ({ title, children, id }: { title: string; children: ReactNode; id?: string }) => <section className={s.block} id={id}><h2>{title}</h2><div>{children}</div></section>;

function MaterialView({ m }: { m: Material }) {
  const { t, pick } = useLocale();
  if (m.state === 'planned') return <div className={s.matPlan}><b>{pick(m.title)}</b><span>{t('ещё не приложено', 'not attached yet')}</span></div>;
  return (
    <details className={s.mat} open={m.role === 'input'}>
      <summary>{pick(m.title)}</summary>
      {m.format === 'table'
        ? <div className={s.scrollX}><table className={s.table}>{(m.body ?? '').split('\n').map((r, i) => { const cells = r.split('\t'); return i === 0 ? <thead key={i}><tr>{cells.map((c, k) => <th key={k}>{c}</th>)}</tr></thead> : <tbody key={i}><tr>{cells.map((c, k) => <td key={k}>{c}</td>)}</tr></tbody>; })}</table></div>
        : <div className={s.preBox}><pre className={m.format === 'code' ? s.preCode : s.pre}>{m.body}</pre><CopyButton text={m.body ?? ''} className={s.copySm} /></div>}
    </details>
  );
}

export function BenchTestPage() {
  const { key = '' } = useParams();
  const { t, locale, pick } = useLocale();
  const li = locale === 'en' ? 1 : 0;
  const rec = useLoad('mb:test:' + key, () => benchApi.test(key));
  const cat = useLoad('mb:catalog', benchApi.catalog);
  const x = rec.data?.key === key ? rec.data : null;
  const list = cat.data?.tests ?? [], i = list.findIndex(y => y.key === key), prev = list[i - 1], next = i < 0 ? undefined : list[i + 1];
  const of = (tag: string): Ref[] => x?.links.filter(l => l.tag === tag) ?? [];
  const mechs = cat.data?.mechanisms.filter(m => of('mechanism').some(l => l.key === m.key)) ?? [];
  const inputs = x?.spec.materials.filter(m => m.role === 'input') ?? [], refs = x?.spec.materials.filter(m => m.role === 'reference') ?? [];
  const d = x && domainById(x.domain);
  return (
    <BenchPage title={x ? pick(x.title) : t('Тест', 'Test')} loading={!x} error={rec.error}>
      {x && <article>
        <nav className={s.crumbs} aria-label={t('Путь', 'Breadcrumbs')}><Link to={ROUTES.bench.tests}>{t('Тесты', 'Tests')}</Link><Link to={`${ROUTES.bench.tests}?domain=${x.domain}`}>{pick(d?.title)}</Link><span>{pick(x.spec.subcategory)}</span></nav>
        <h1 className={s.h1}>{pick(x.title)}</h1>
        <p className={s.lead}>{pick(x.summary)}</p>
        <dl className={s.meta}>
          <div><dt>Test ID</dt><dd className={s.code}>{x.key}</dd></div>
          <div><dt>{t('Версия', 'Version')}</dt><dd>{x.version}</dd></div>
          <div><dt>{t('Статус', 'Status')}</dt><dd><StatusTag status={x.status} /></dd></div>
          <div><dt>{t('Сложность', 'Difficulty')}</dt><dd><LevelTag level={x.level} /></dd></div>
          <div><dt>{t('Тип задачи', 'Task type')}</dt><dd>{TASK_LABEL[x.task][li]}</dd></div>
          <div><dt>{t('Оценка', 'Evaluation')}</dt><dd>{METHOD_LABEL[x.method][li]}</dd></div>
          <div><dt>{t('Результаты', 'Results')}</dt><dd>{x.experiments.length ? t('Экспериментов: ', 'Experiments: ') + x.experiments.length : NOT_TESTED}</dd></div>
        </dl>

        <div className={s.duo}>
          <section><h2>{t('Гипотеза', 'Hypothesis')}</h2><p>{pick(x.spec.hypothesis)}</p></section>
          <section><h2>{t('Какую слабость выявляет', 'The weakness it reveals')}</h2><p>{pick(x.spec.weakness)}</p></section>
        </div>

        <section className={s.prompt} id="prompt">
          <header><h2>{t('Промпт', 'Prompt')}</h2><CopyButton text={x.spec.prompt.text} label={t('Скопировать промпт', 'Copy prompt')} className={s.copy} /></header>
          <pre lang={x.spec.prompt.lang}>{x.spec.prompt.text}</pre>
          {x.spec.prompt.settings && <p>{pick(x.spec.prompt.settings)}</p>}
        </section>

        {inputs.length > 0 && <Block title={t('Входные материалы', 'Input materials')}>{inputs.map((m, k) => <MaterialView key={k} m={m} />)}</Block>}
        <Block title={t('Ожидаемый результат', 'Expected result')}><p>{pick(x.spec.expected)}</p></Block>
        {refs.length > 0 && <Block title={t('Эталон', 'Reference')}>{refs.map((m, k) => <MaterialView key={k} m={m} />)}</Block>}
        <Block title={t('Критерии оценки', 'Evaluation criteria')}><ul className={s.crit}>{x.spec.criteria.map((c, k) => <li key={k}>{pick(c)}<span>{c.by === 'auto' ? t('автоматически', 'automated') : t('эксперт', 'expert')}</span></li>)}</ul></Block>
        <Block title={t('Критические ошибки', 'Critical failures')}><ul className={s.fatal}>{x.spec.critical.map((c, k) => <li key={k}>{pick(c)}</li>)}</ul></Block>
        <Block title={t('Результаты моделей', 'Model results')} id="results">{x.experiments.length ? <ExperimentTable items={x.experiments} hide="test" /> : <NotTested>{x.status === 'draft' ? t('Тест в черновике. Эксперименты начнутся, когда промпт и материалы будут зафиксированы.', 'This test is a draft. Experiments start once the prompt and materials are frozen.') : t('По этому тесту ещё не было экспериментов.', 'No experiments have been run on this test yet.')}</NotTested>}</Block>

        <section className={s.sec}>
          <h2 className={s.h2}>{t('Связь с атласом', 'Links to the atlas')}</h2>
          <EvidenceChain incidents={of('incident')} mechanisms={mechs} tests={[{ key: x.key, title: pick(x.title) }]} experiments={x.experiments.length} here={x.key} />
          {(of('research').length > 0 || of('term').length > 0) && <dl className={s.rel}>
            {of('research').length > 0 && <div><dt>{t('Исследования', 'Research')}</dt><dd>{of('research').map(l => <Link key={l.key} to={ROUTES.atlas('research', l.key)}>{pick(l.title)}</Link>)}</dd></div>}
            {of('term').length > 0 && <div><dt>{t('Термины', 'Terms')}</dt><dd>{of('term').map(l => <Link key={l.key} to={ROUTES.atlas('glossary', l.key)}>{pick(l.title)}</Link>)}</dd></div>}
          </dl>}
        </section>
        <nav className={s.pager} aria-label={t('Соседние тесты', 'Adjacent tests')}>{prev ? <Link to={ROUTES.bench.test(prev.key)}>← {pick(prev.title)}</Link> : <span />}{next && <Link to={ROUTES.bench.test(next.key)}>{pick(next.title)} →</Link>}</nav>
      </article>}
    </BenchPage>
  );
}
