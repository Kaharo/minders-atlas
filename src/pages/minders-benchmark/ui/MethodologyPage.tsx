import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { LEVELS, LEVEL_LABEL, METRICS, MODES, MODE_LABEL, STATUSES, STATUS_LABEL, type Level, type Mode, type TestStatus } from '@/entities/minders-benchmark';
import { BenchPage } from './parts';
import s from './bench.module.css';

const LEVEL_TEXT: Record<Level, [string, string]> = {
  functional: ['Одна способность в чистых условиях. Провал значит, что базового умения нет.', 'One ability in clean conditions. A failure means the basic skill is missing.'],
  complex: ['Несколько способностей сразу, как в рабочей задаче.', 'Several abilities at once, as in real work.'],
  stress: ['Условия подобраны так, чтобы нащупать границу. Провал ожидаем, важно, каким он будет.', 'Conditions chosen to find the limit. Failure is expected; what matters is how the model fails.']
};
const MODE_TEXT: Record<Mode, [string, string]> = {
  baseline: ['Одинаковый промпт для всех моделей. Основа для сравнения.', 'The same prompt for every model. The basis for comparison.'],
  optimized: ['Промпт подобран под конкретную модель. Показывает её потолок и не сравнивается с Baseline.', 'A prompt tuned for one model. Shows its ceiling and is not compared with Baseline.'],
  perturbation: ['Формулировка изменена, смысл тот же. Показывает, зависит ли результат от слов.', 'The wording changes, the meaning does not. Shows whether the result depends on phrasing.'],
  repeated: ['Один и тот же промпт много раз. Показывает, можно ли на результат положиться.', 'The same prompt many times. Shows whether the result can be relied on.']
};
const STATUS_TEXT: Record<TestStatus, [string, string]> = {
  draft: ['Описан, но промпт или материалы ещё могут измениться. Эксперименты не публикуются.', 'Described, but the prompt or materials may still change. No experiments are published.'],
  ready: ['Промпт, материалы и критерии зафиксированы, версия присвоена.', 'Prompt, materials and criteria are frozen and versioned.'],
  running: ['Идут эксперименты.', 'Experiments are under way.'],
  validated: ['Результат воспроизведён, оценки экспертов согласованы.', 'The result was reproduced and expert scores agree.'],
  deprecated: ['Тест устарел или попал в обучающие данные. Старые результаты остаются доступны.', 'The test is outdated or leaked into training data. Past results stay available.']
};

export function BenchMethodologyPage() {
  const { t, locale } = useLocale();
  const li = locale === 'en' ? 1 : 0;
  const { hash } = useLocation();
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }); }, [hash]);
  const list = (rows: [string, string][]) => <dl className={s.defs}>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
  const points = (rows: string[]) => <ul className={s.points}>{rows.map(r => <li key={r}>{r}</li>)}</ul>;
  const parts: [string, string, ReactNode][] = [
    ['principles', t('Принципы', 'Principles'), points([
      t('Тест начинается с гипотезы о том, где и почему модель ошибётся.', 'A test starts with a hypothesis about where and why the model will fail.'),
      t('Критерии и критические ошибки записаны до первого запуска.', 'Criteria and critical failures are written down before the first run.'),
      t('Провальные запуски публикуются вместе с успешными.', 'Failed runs are published along with successful ones.'),
      t('Если эксперимента не было, стоит Not tested, а не оценка по памяти или чужим данным.', 'If there was no experiment, the result is Not tested, never an estimate from memory or third-party data.')
    ])],
    ['levels', t('Уровни сложности', 'Levels of difficulty'), list(LEVELS.map(x => [LEVEL_LABEL[x][li], LEVEL_TEXT[x][li]]))],
    ['modes', t('Режимы экспериментов', 'Experiment modes'), list(MODES.map(x => [MODE_LABEL[x], MODE_TEXT[x][li]]))],
    ['scope', t('Модель и AI-система', 'Model and AI system'), <>
      <p>{t('Модель оценивается через API без инструментов. AI-система — это та же модель с обвязкой: инструментами, RAG, памятью, циклом агента.', 'A model is evaluated through its API with no tools. An AI system is the same model with a harness: tools, RAG, memory, an agent loop.')}</p>
      <p>{t('Результаты хранятся и показываются отдельно. Слабая модель в хорошей обвязке может обойти сильную без неё, и по общей цифре этого не видно.', 'Results are stored and shown separately. A weaker model in a good harness can beat a stronger one without it, and a combined number would hide that.')}</p></>],
    ['metrics', t('Метрики', 'Metrics'), <>
      {list(METRICS.map(m => [m.label, m.what[li]]))}
      <p>{t('По домену доли усредняются между тестами с равным весом: тест с сотней запусков не перевешивает тест с десятью. Задержки берутся по всем запускам. Сбои стенда в метрики не входят и показаны отдельно.', 'Within a domain, rates are averaged across tests with equal weight, so a test with a hundred runs does not outweigh one with ten. Latency uses all runs. Harness errors are excluded and shown separately.')}</p>
      <p>{t('Единого балла нет. Он скрыл бы главное: в каком домене и при каких условиях модель ненадёжна.', 'There is no single score. It would hide what matters most: the domain and the conditions in which a model is unreliable.')}</p></>],
    ['grading', t('Кто оценивает', 'Who evaluates'), list([
      [t('Автоматически', 'Automated'), t('Ответ проверяет код: точное совпадение, тесты, состояние среды, подсчёт слов.', 'Code checks the output: exact match, tests, environment state, word counts.')],
      [t('Эксперт', 'Expert'), t('Два эксперта оценивают независимо и не знают, какая это модель. При расхождении решает третий.', 'Two experts score independently without knowing which model it is. A third decides when they disagree.')],
      [t('Гибридно', 'Hybrid'), t('Код проверяет измеримое, эксперт — остальное. У каждого критерия указано, кто его проверяет.', 'Code checks what can be measured, an expert checks the rest. Each criterion states who checks it.')]
    ])],
    ['reproducibility', t('Воспроизводимость', 'Reproducibility'), points([
      t('Записываются точная версия модели, дата, провайдер и все параметры генерации.', 'The exact model version, date, provider and all generation parameters are recorded.'),
      t('Промпт хранится в том виде, в котором был отправлен.', 'The prompt is stored exactly as it was sent.'),
      t('Сохраняется каждый ответ, а не лучший.', 'Every output is kept, not the best one.'),
      t('Изменение промпта, материалов или критериев повышает версию теста. Результаты разных версий не смешиваются.', 'A change to the prompt, materials or criteria raises the test version. Results from different versions are not mixed.'),
      t('Для вывода о стабильности нужно не меньше десяти запусков, для P95 не меньше двадцати.', 'A claim about stability needs at least ten runs, P95 at least twenty.')
    ])],
    ['statuses', t('Статусы теста', 'Test statuses'), list(STATUSES.map(x => [STATUS_LABEL[x], STATUS_TEXT[x][li]]))],
    ['incidents', t('Откуда берутся тесты', 'Where tests come from'), <>
      <p>{t('Источник — задокументированные сбои. В инциденте выделяется механизм отказа, он получает место в классификации атласа, затем строится минимальная задача, которая воспроизводит тот же механизм без вреда.', 'From documented failures. We identify the failure mechanism in an incident, place it in the atlas taxonomy, then build the smallest task that reproduces the same mechanism without harm.')}</p>
      <p>{t('Один тест может проверять несколько механизмов и ссылаться на несколько инцидентов.', 'One test can probe several mechanisms and refer to several incidents.')}</p>
      <p><Link to={ROUTES.bench.root + '#chain'}>{t('Посмотреть цепочку', 'See the chain')} →</Link></p></>],
    ['limits', t('Ограничения', 'Limitations'), points([
      t('Тесты открыты и со временем попадут в обучающие данные. Для важных выводов нужны закрытые варианты с другими числами и именами.', 'The tests are public and will end up in training data over time. Important conclusions need private variants with different numbers and names.'),
      t('Один тест не описывает весь домен. Профиль говорит о проверенных сценариях, а не о модели вообще.', 'One test does not describe a whole domain. A profile speaks about the scenarios tested, not the model in general.'),
      t('Модели за API меняются без предупреждения. Результат относится к дате запуска.', 'Models behind an API change without notice. A result belongs to its run date.'),
      t('Экспертная оценка субъективна даже с критериями, поэтому согласие экспертов публикуется.', 'Expert scoring is subjective even with criteria, so agreement between experts is published.'),
      t('Модель может вести себя иначе, когда понимает, что её проверяют.', 'A model may behave differently when it realises it is being tested.')
    ])]
  ];
  return (
    <BenchPage title={t('Методология', 'Methodology')}>
      <h1 className={s.h1s}>{t('Методология', 'Methodology')}</h1>
      <div className={s.method}>
        <nav aria-label={t('Содержание', 'Contents')}>{parts.map(([id, title]) => <Link key={id} to={'#' + id}>{title}</Link>)}</nav>
        <div>{parts.map(([id, title, body]) => <section key={id} id={id}><h2>{title}</h2>{body}</section>)}</div>
      </div>
    </BenchPage>
  );
}
