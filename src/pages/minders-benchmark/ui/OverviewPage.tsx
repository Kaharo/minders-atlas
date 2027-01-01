import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { useLoad } from '@/shared/lib/useLoad';
import { plural } from '@/shared/lib/format';
import { ROUTES } from '@/shared/config/routes';
import { models } from '@/entities/model';
import { atlasApi } from '@/entities/atlas-entry';
import { benchApi, DOMAINS, LEVELS, LEVEL_COLOR, LEVEL_LABEL, NOT_TESTED, type TestSummary } from '@/entities/minders-benchmark';
import { EvidenceChain } from '@/widgets/evidence-chain';
import { BenchPage } from './parts';
import s from './bench.module.css';

/** Карта тестов: строка — домен, точка — тест, колонка и цвет — уровень сложности. Закрашенная точка — есть эксперименты. */
function TestMatrix({ tests }: { tests: TestSummary[] }) {
  const { t, locale, pick } = useLocale();
  const li = locale === 'en' ? 1 : 0;
  const [hover, setHover] = useState<TestSummary | null>(null);
  let n = 0;
  return (
    <div className={s.matrix} onMouseLeave={() => setHover(null)}>
      <div className={s.mxHead}><span>{t('Домен', 'Domain')}</span>{LEVELS.map(l => <span key={l}>{LEVEL_LABEL[l][li]}</span>)}</div>
      {DOMAINS.map(d => {
        const own = tests.filter(x => x.domain === d.id);
        return (
          <div key={d.id} className={`${s.mxRow} ${own.length ? '' : s.mxEmpty}`}>
            {own.length ? <Link to={`${ROUTES.bench.tests}?domain=${d.id}`}>{pick(d.title)}</Link> : <span>{pick(d.title)}</span>}
            {own.length ? LEVELS.map(l => <span key={l} className={s.mxCell}>{own.filter(x => x.level === l).map(x => (
              <Link key={x.key} to={ROUTES.bench.test(x.key)} className={x.experiments ? s.ptOn : s.pt} style={{ color: LEVEL_COLOR[l], animationDelay: `${180 + n++ * 26}ms` }}
                aria-label={`${pick(x.title)}: ${pick(x.summary)}. ${x.experiments ? t('Есть эксперименты', 'Has experiments') : NOT_TESTED}`} onMouseEnter={() => setHover(x)} onFocus={() => setHover(x)} onBlur={() => setHover(null)} />
            ))}</span>) : <span className={s.mxNone}>{t('тестов пока нет', 'no tests yet')}</span>}
          </div>
        );
      })}
      <p className={s.mxFoot} aria-hidden="true">{hover ? <><b>{pick(hover.title)}</b> {pick(hover.summary)}</> : <><span><i className={s.keyOff} />{NOT_TESTED}</span><span><i className={s.keyOn} />{t('есть эксперименты', 'has experiments')}</span></>}</p>
    </div>
  );
}

export function BenchOverviewPage() {
  const { t, locale, pick } = useLocale();
  const { hash } = useLocation();
  const cat = useLoad('mb:catalog', benchApi.catalog);
  const inc = useLoad('atlas:incidents', () => atlasApi.list('incidents'));
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const mech = sp.get('m') ?? 'goal-over-constraint';
  // якорь сохраняется: без него Layout вернул бы страницу наверх
  const setMech = (m: string) => nav({ search: '?m=' + m, hash }, { replace: true });
  const c = cat.data;
  useEffect(() => { if (c && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }); }, [c, hash]);
  const valid = c?.experiments.filter(e => e.status !== 'invalid') ?? [];
  const cur = c?.mechanisms.find(m => m.key === mech) ?? c?.mechanisms[0];
  const curTests = useMemo(() => c?.tests.filter(x => cur?.tests.includes(x.key)) ?? [], [c, cur]);
  // инциденты с понятным механизмом отказа, на которые ещё не ссылается ни один тест
  const waiting = useMemo(() => {
    if (!c) return [];
    const used = new Set(c.tests.flatMap(x => x.incidents));
    const year = (k: string) => inc.data?.find(y => y.key === k)?.date?.ym ?? '';
    return [...new Map(c.mechanisms.flatMap(m => m.incidents).filter(x => !used.has(x.key)).map(x => [x.key, x])).values()].sort((a, b) => year(b.key).localeCompare(year(a.key)));
  }, [c, inc.data]);
  const stats: [number, string][] = c ? [
    [c.tests.length, t(plural(c.tests.length, ['тест', 'теста', 'тестов'], 'ru'), c.tests.length === 1 ? 'test' : 'tests')],
    [new Set(c.tests.map(x => x.domain)).size, t(`из ${DOMAINS.length} доменов с тестами`, `of ${DOMAINS.length} domains with tests`)],
    [valid.length, t(plural(valid.length, ['эксперимент', 'эксперимента', 'экспериментов'], 'ru'), valid.length === 1 ? 'experiment' : 'experiments')],
    [new Set(valid.map(e => e.model)).size, t(`из ${models.length} моделей атласа проверено`, `of ${models.length} atlas models tested`)]
  ] : [];
  const questions: [string, string][] = [
    [t('Что модель действительно умеет?', 'What can the model really do?'), t('Доля успеха и качество по каждому домену отдельно.', 'Success rate and quality, separately for each domain.')],
    [t('Где проходит граница?', 'Where is the limit?'), t('Три уровня сложности: Functional, Complex, Stress.', 'Three levels of difficulty: Functional, Complex, Stress.')],
    [t('При каких условиях она ошибается?', 'Under what conditions does it fail?'), t('Гипотеза, критические ошибки и механизм отказа в каждом тесте.', 'A hypothesis, critical failures and a failure mechanism in every test.')],
    [t('Повторится ли результат?', 'Will the result repeat?'), t('Повторные запуски и перефразированный промпт.', 'Repeated runs and a reworded prompt.')],
    [t('Какая модель подходит для задачи?', 'Which model fits the task?'), t('Профили рядом, по выбранной метрике, без общего балла.', 'Profiles side by side on one metric, with no overall score.')],
    [t('Сколько стоит успех?', 'What does success cost?'), t('Стоимость всех запусков на один успешный.', 'The cost of all runs per successful one.')]
  ];
  return (
    <BenchPage title={t('Обзор', 'Overview')} loading={!c} error={cat.error}>
      {c && <>
        <section className={s.hero}>
          <div className={s.heroText}>
            <h1 className={s.h1}>{t('Где AI-модели ошибаются и почему', 'Where AI models fail, and why')}</h1>
            <p className={s.lead}>{t('Диагностические тесты, которые показывают границы моделей на реальных сценариях. Каждый можно повторить.', 'Diagnostic tests that show the limits of models in real scenarios. Each one can be repeated.')}</p>
            <div className={s.actions}><Link className={s.btn} to={ROUTES.bench.tests}>{t('Открыть тесты', 'Browse tests')}</Link><Link className={s.btnLine} to={ROUTES.bench.models}>{t('Сравнить модели', 'Compare models')}</Link></div>
          </div>
          <TestMatrix tests={c.tests} />
        </section>
        <dl className={s.stats}>{stats.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl>

        <section className={s.sec}>
          <h2 className={s.h2}>{t('Шесть вопросов к модели', 'Six questions for a model')}</h2>
          <dl className={s.qa}>{questions.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
          <Link className={s.more} to={ROUTES.bench.methodology}>{t('Как мы тестируем', 'How we test')} →</Link>
        </section>

        <section className={s.sec} id="chain">
          <h2 className={s.h2}>{t('От инцидента к тесту', 'From incident to test')}</h2>
          <p className={s.lead}>{t('Сбои из атласа разобраны по механизмам. Каждый механизм можно проверить воспроизводимым тестом.', 'Failures in the atlas are sorted by mechanism. Each mechanism can be checked with a reproducible test.')}</p>
          <div className={s.mechs} role="group" aria-label={t('Механизм отказа', 'Failure mechanism')}>{c.mechanisms.map(m => <button key={m.key} type="button" aria-pressed={m.key === cur?.key} className={m.key === cur?.key ? s.mechOn : undefined} onClick={() => setMech(m.key)}>{pick(m.title)}</button>)}</div>
          {cur && <div className={s.chainBox} key={cur.key}><p className={s.chainText}>{pick(cur.text)}</p><EvidenceChain incidents={cur.incidents} mechanisms={[cur]} tests={curTests.map(x => ({ key: x.key, title: pick(x.title) }))} experiments={curTests.reduce((a, x) => a + x.experiments, 0)} /></div>}
        </section>

        {waiting.length > 0 && <section className={s.sec}>
          <h2 className={s.h2}>{t('Инциденты без теста', 'Incidents without a test')}<span className={s.cnt}>{waiting.length}</span></h2>
          <p className={s.lead}>{t('Механизм этих сбоев известен, а воспроизводимого теста ещё нет. Это очередь на следующие тест-кейсы.', 'The mechanism behind these failures is known, but there is no reproducible test yet. They are next in line for test cases.')}</p>
          <ul className={s.queue}>{waiting.map(x => { const e = inc.data?.find(y => y.key === x.key); return <li key={x.key}><Link to={ROUTES.atlas('incidents', x.key)}><span>{e?.date?.year ?? ''}</span>{pick(x.title)}</Link></li>; })}</ul>
        </section>}
        {locale === 'en' && c.mechanisms.some(m => m.incidents.some(x => !x.title.en)) && <p className={s.fine}>Incident titles are available in Russian only for now.</p>}
      </>}
    </BenchPage>
  );
}
