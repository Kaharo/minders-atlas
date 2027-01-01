import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { useLoad } from '@/shared/lib/useLoad';
import { useQueryParam } from '@/shared/lib/useQueryParam';
import { ROUTES } from '@/shared/config/routes';
import { benchApi, MODES, MODE_LABEL, SCOPES, SCOPE_LABEL } from '@/entities/minders-benchmark';
import { BenchPage, Choice, ExperimentTable, modelName } from './parts';
import s from './bench.module.css';

export function BenchExperimentsPage() {
  const { t, locale } = useLocale();
  const li = locale === 'en' ? 1 : 0;
  const cat = useLoad('mb:catalog', benchApi.catalog);
  const [test, setTest] = useQueryParam('test');
  const [model, setModel] = useQueryParam('model');
  const [mode, setMode] = useQueryParam('mode');
  const [scope, setScope] = useQueryParam('scope');
  const all = cat.data?.experiments ?? [];
  const shown = all.filter(x => (!test || x.test.key === test) && (!model || x.model === model) && (!mode || x.mode === mode) && (!scope || x.scope === scope));
  const record: [string, string][] = [
    [t('Версии', 'Versions'), t('Точная версия модели, версия теста и дата запуска.', 'The exact model version, test version and run date.')],
    [t('Промпт', 'Prompt'), t('Текст в том виде, в котором он был отправлен.', 'The text exactly as it was sent.')],
    [t('Параметры', 'Parameters'), t('Температура, лимиты, seed. Для AI-системы ещё обвязка, инструменты и RAG.', 'Temperature, limits, seed. For an AI system, also the harness, tools and RAG.')],
    [t('Запуски', 'Runs'), t('Ответ, исход, время и стоимость каждого запуска, включая неудачные.', 'Output, outcome, time and cost of every run, failed ones included.')],
    [t('Ошибки', 'Failures'), t('Критические ошибки и механизм отказа из классификации атласа.', 'Critical failures and the failure mechanism from the atlas taxonomy.')]
  ];
  return (
    <BenchPage title={t('Эксперименты', 'Experiments')} loading={!cat.data} error={cat.error}>
      <h1 className={s.h1s}>{t('Эксперименты', 'Experiments')}<span className={s.cnt}>{all.length}</span></h1>
      {all.length ? <>
        <div className={s.controls}>
          <Choice label={t('Режим', 'Mode')} value={mode} options={[['', t('Все', 'All')], ...MODES.map(x => [x, MODE_LABEL[x]] as [string, string])]} onChange={setMode} />
          <Choice label={t('Уровень', 'Scope')} value={scope} options={[['', t('Все', 'All')], ...SCOPES.map(x => [x, SCOPE_LABEL[x][li]] as [string, string])]} onChange={setScope} />
        </div>
        {(test || model) && <p className={s.pins}>{test && <button type="button" onClick={() => setTest(null)}>{test} ×</button>}{model && <button type="button" onClick={() => setModel(null)}>{modelName(model)} ×</button>}</p>}
        {shown.length ? <ExperimentTable items={shown} /> : <p className={s.note}>{t('По этим фильтрам экспериментов нет.', 'No experiments match these filters.')}</p>}
      </> : <p className={s.lead}>{t('Экспериментов ещё не было. Все тесты сейчас в черновике, и мы не показываем цифры, которых не измеряли.', 'No experiments have been run yet. All tests are drafts, and we do not show numbers we have not measured.')}</p>}
      <section className={s.sec}>
        <h2 className={s.h2}>{t('Что хранит каждая запись', 'What every record keeps')}</h2>
        <dl className={s.qa}>{record.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <Link className={s.more} to={ROUTES.bench.methodology + '#reproducibility'}>{t('Правила воспроизводимости', 'Reproducibility rules')} →</Link>
      </section>
    </BenchPage>
  );
}
