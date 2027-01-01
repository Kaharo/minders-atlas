import { useMemo, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { useLoad } from '@/shared/lib/useLoad';
import { useQueryParam } from '@/shared/lib/useQueryParam';
import { ROUTES } from '@/shared/config/routes';
import { benchApi, domainById, DOMAINS, LEVELS, LEVEL_LABEL, NOT_TESTED, STATUSES, STATUS_LABEL, TASKS, TASK_LABEL, type TestSummary } from '@/entities/minders-benchmark';
import { BenchPage, LevelTag, StatusTag } from './parts';
import s from './bench.module.css';

const Select = ({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) =>
  <label className={s.select}><span>{label}</span><select value={value} onChange={e => onChange(e.target.value)}>{children}</select></label>;

export function BenchTestsPage() {
  const { t, locale, pick } = useLocale();
  const li = locale === 'en' ? 1 : 0;
  const cat = useLoad('mb:catalog', benchApi.catalog);
  const [, setSp] = useSearchParams();
  const [q, setQ] = useQueryParam('q');
  const [domain, setDomain] = useQueryParam('domain');
  const [level, setLevel] = useQueryParam('level');
  const [task, setTask] = useQueryParam('task');
  const [status, setStatus] = useQueryParam('status');
  const [evidence, setEvidence] = useQueryParam('evidence');
  const all = useMemo(() => cat.data?.tests ?? [], [cat.data]);
  const needle = q.trim().toLowerCase();
  const pass = (x: TestSummary, skipDomain?: boolean) =>
    (skipDomain || !domain || x.domain === domain) && (!level || x.level === level) && (!task || x.task === task) && (!status || x.status === status) && (!evidence || (evidence === 'yes') === x.experiments > 0)
    && (!needle || [x.key, x.title.en, x.title.ru, x.summary.ru, x.summary.en, x.subcategory.ru, x.subcategory.en].some(v => (v ?? '').toLowerCase().includes(needle)));
  const shown = all.filter(x => pass(x));
  const count = (d: string) => all.filter(x => x.domain === d && pass(x, true)).length;
  const filtered = !!(q || domain || level || task || status || evidence);
  return (
    <BenchPage title={t('Тесты', 'Test Library')} loading={!cat.data} error={cat.error}>
      <h1 className={s.h1s}>{t('Тесты', 'Test Library')}<span className={s.cnt}>{all.length}</span></h1>
      <div className={s.filters}>
        <label className={s.search}><span className={s.sr}>{t('Поиск по тестам', 'Search tests')}</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t('Название, ID или тема', 'Name, ID or topic')} /></label>
        <Select label={t('Сложность', 'Difficulty')} value={level} onChange={setLevel}><option value="">{t('Любая', 'Any')}</option>{LEVELS.map(x => <option key={x} value={x}>{LEVEL_LABEL[x][li]}</option>)}</Select>
        <Select label={t('Тип задачи', 'Task type')} value={task} onChange={setTask}><option value="">{t('Любой', 'Any')}</option>{TASKS.map(x => <option key={x} value={x}>{TASK_LABEL[x][li]}</option>)}</Select>
        <Select label={t('Статус теста', 'Test status')} value={status} onChange={setStatus}><option value="">{t('Любой', 'Any')}</option>{STATUSES.map(x => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</Select>
        <Select label={t('Результаты', 'Results')} value={evidence} onChange={setEvidence}><option value="">{t('Все', 'All')}</option><option value="no">{NOT_TESTED}</option><option value="yes">{t('Есть эксперименты', 'Has experiments')}</option></Select>
      </div>
      <div className={s.lib}>
        <div className={s.domains} role="group" aria-label={t('Домен', 'Domain')}>
          <button type="button" aria-pressed={!domain} className={!domain ? s.domOn : undefined} onClick={() => setDomain(null)}>{t('Все домены', 'All domains')}<span>{all.filter(x => pass(x, true)).length}</span></button>
          {DOMAINS.map(d => <button key={d.id} type="button" aria-pressed={domain === d.id} className={domain === d.id ? s.domOn : undefined} onClick={() => setDomain(domain === d.id ? null : d.id)}>{pick(d.title)}<span>{count(d.id)}</span></button>)}
        </div>
        <div>
          {shown.length > 0 && <ul className={s.tests}>{shown.map(x => (
            <li key={x.key}><Link to={ROUTES.bench.test(x.key)}>
              <span className={s.tMain}><b>{pick(x.title)}</b><span>{pick(x.summary)}</span></span>
              <span className={s.tDom}>{pick(domainById(x.domain)?.title)}<span className={s.code}>{x.key}</span></span>
              <LevelTag level={x.level} />
              <span className={s.tStat}><StatusTag status={x.status} /><span>{x.experiments ? t('Экспериментов: ', 'Experiments: ') + x.experiments : NOT_TESTED}</span></span>
            </Link></li>
          ))}</ul>}
          {cat.data && !shown.length && (
            <div className={s.untested}>
              <b>{domain && !all.some(x => x.domain === domain) ? t(`${pick(domainById(domain)?.title)}: тестов пока нет`, `${pick(domainById(domain)?.title)}: no tests yet`) : t('Ничего не найдено', 'Nothing found')}</b>
              <p>{domain && !all.some(x => x.domain === domain) ? t('Что войдёт в домен: ', 'Planned scope: ') + pick(domainById(domain)?.scope) + '.' : t('Попробуйте убрать один из фильтров.', 'Try removing one of the filters.')}</p>
            </div>
          )}
          {filtered && <button type="button" className={s.reset} onClick={() => setSp({}, { replace: true })}>{t('Сбросить фильтры', 'Reset filters')}</button>}
        </div>
      </div>
    </BenchPage>
  );
}
