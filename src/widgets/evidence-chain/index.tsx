import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { ROUTES } from '@/shared/config/routes';
import { BLOCK_BY_ID, TOPICS } from '@/entities/term';
import { NOT_TESTED, type Mechanism, type Ref } from '@/entities/minders-benchmark';
import s from './evidenceChain.module.css';

interface Props { incidents: Ref[]; mechanisms: Mechanism[]; tests: { key: string; title: string }[]; experiments: number; here?: string }

/** Цепочка Minders Benchmark: инцидент → механизм отказа → место в классификации → тест → результат эксперимента. */
export function EvidenceChain({ incidents, mechanisms, tests, experiments, here }: Props) {
  const { t, locale, pick } = useLocale();
  const li = locale === 'en' ? 1 : 0;
  const places = [...new Map(mechanisms.map(m => [m.block + m.topic, m])).values()];
  const steps: [string, ReactNode][] = [
    [t('Инцидент', 'Incident'), incidents.length ? incidents.map(x => <Link key={x.key} to={ROUTES.atlas('incidents', x.key)}>{pick(x.title)}</Link>) : <span className={s.none}>{t('В атласе такого случая пока нет', 'No such case in the atlas yet')}</span>],
    [t('Механизм отказа', 'Failure mechanism'), mechanisms.map(m => <Link key={m.key} to={`${ROUTES.bench.root}?m=${m.key}#chain`}>{pick(m.title)}</Link>)],
    [t('Классификация', 'Taxonomy'), places.map(m => <span key={m.key} className={s.place}><i style={{ background: BLOCK_BY_ID[m.block]?.color }} />{BLOCK_BY_ID[m.block]?.label[li]} · {TOPICS[m.topic]?.[li] ?? m.topic}</span>)],
    [t('Тест', 'Benchmark test'), tests.length ? tests.map(x => x.key === here ? <b key={x.key}>{x.title}</b> : <Link key={x.key} to={ROUTES.bench.test(x.key)}>{x.title}</Link>) : <span className={s.none}>{t('Тест ещё не создан', 'No test yet')}</span>],
    [t('Результат', 'Evidence'), experiments ? <Link to={here ? `${ROUTES.bench.experiments}?test=${here}` : ROUTES.bench.experiments}>{t('Экспериментов: ', 'Experiments: ')}{experiments}</Link> : <span className={s.none}>{NOT_TESTED}</span>]
  ];
  return (
    <ol className={s.chain}>
      {steps.map(([label, body], i) => <li key={label} className={i === 4 && !experiments ? s.off : undefined}><span className={s.label}>{label}</span><div className={s.items}>{body}</div></li>)}
    </ol>
  );
}
