import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/config/routes';
import { useLocale } from '@/shared/i18n';
import { useLoad } from '@/shared/lib/useLoad';
import { ErrorNote } from '@/shared/ui';
import { BLOCK_BY_ID, TOPICS } from '@/entities/term';
import { modelById } from '@/entities/model';
import { board, floor, fmt } from '@/entities/benchmark';
import { atlasApi, dateLabel, KIND_LABEL, type AtlasEntry, type Section } from '@/entities/atlas-entry';
import s from './AtlasMatrix.module.css';

const PHRASE: Record<string, [string, string]> = { is_a: ['разновидность:', 'a kind of'], uses: ['использует:', 'uses'], related_to: ['связано:', 'related:'] };
const PHRASE_IN: Record<string, [string, string]> = { is_a: ['частный случай:', 'includes'], uses: ['используется в:', 'used by'], related_to: ['связано:', 'related:'] };
const SEV: Record<number, [string, string]> = { 3: ['критичный', 'critical'], 2: ['заметный', 'notable'], 1: ['фоновый', 'background'] };
const OUT: Record<Section, [string, string]> = { incidents: ['Чем закончилось', 'How it ended'], research: ['Что с этим делать', 'What to do with it'], glossary: ['Как это работает', 'How it works'], benchmarks: ['Как читать результат', 'How to read the result'] };
const tagSection = (tag: string): Section => (tag === 'term' ? 'glossary' : tag === 'research' ? 'research' : tag === 'incident' ? 'incidents' : 'benchmarks');

interface Props { section: Section; recordKey: string; entries: AtlasEntry[]; modelId: string; onPick: (key: string | null) => void; onOpen: (section: Section, key: string) => void; onModel: (id: string) => void; className?: string; style?: React.CSSProperties }

/** Запись раздела как статья: рубрика-блок, заголовок, дата, текст, вывод, источники, немного тегов в конце. */
export function EntryArticle({ section, recordKey, entries, modelId, onPick, onOpen, onModel, className, style }: Props) {
  const { t, locale, pick } = useLocale();
  const en = locale === 'en', li = en ? 1 : 0;
  const rec = useLoad(`rec:${section}:${recordKey}`, () => atlasApi.get(section, recordKey));
  const [all, setAll] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => { box.current?.scrollTo(0, 0); setAll(false); if (window.innerWidth < 760) box.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [recordKey]);
  const x = rec.data && rec.data.key === recordKey ? rec.data : null;
  const brief = entries.find(e => e.key === recordKey);
  const block = BLOCK_BY_ID[(x?.domain ?? brief?.domain.domain) as keyof typeof BLOCK_BY_ID];
  const title = x ? pick(x.title) : brief ? pick(brief.title) : '';
  const date = x?.date ?? brief?.date ?? null;
  const bd = x?.results ? board({ id: x.key, key: x.key, title: { ru: null, en: null }, kind: x.kind ?? '', results: x.results }) : [];
  const top = bd[0]?.[1] ?? 100, mine = bd.findIndex(r => r[0] === modelId), lim = 10;
  const rows = bd.map((_, i) => i).filter(i => all || i < lim || i === mine);
  const rel = x?.relations ?? [], mechs = rel.filter(r => r.other.tag === 'mechanism'), tests = rel.filter(r => r.other.tag === 'mbtest'), near = rel.filter(r => r.other.tag !== 'mechanism' && r.other.tag !== 'mbtest');
  const i = entries.findIndex(e => e.key === recordKey), older = entries[i + 1], newer = i > 0 ? entries[i - 1] : undefined;
  const origin = x ? pick(x.origin) : '';
  const tags = x ? [x.kind ? KIND_LABEL[x.kind]?.[li] ?? x.kind : '', x.sev ? SEV[x.sev]?.[li] : '', x.topic ? TOPICS[x.topic]?.[li] : ''].filter(Boolean).slice(0, 3) : [];
  return (
    <article ref={box} key={recordKey} className={`${s.art} ${className ?? ''}`} style={style}>
      <button type="button" className={s.x} onClick={() => onPick(null)} aria-label={t('Закрыть запись', 'Close entry')}>×</button>
      <div className={s.in}>
        {block && <div className={s.kick} style={{ color: `hsl(${block.hue},70%,38%)` }}><i />{block.label[li]}</div>}
        <h2 className={s.h}>{title}</h2>
        <div className={s.by}>{[dateLabel(date, en), origin].filter(v => v && v !== '—').join(' · ')}{x?.status === 'draft' && <span className={s.draft}>{t('черновик', 'draft')}</span>}</div>
        {rec.error && <ErrorNote>{rec.error}</ErrorNote>}
        {x && (
          <>
            {pick(x.text) && <p className={s.body}>{pick(x.text)}</p>}
            {pick(x.response) && <div className={s.out} style={{ color: block?.color }}><b>{OUT[section][li]}</b><span>{pick(x.response)}</span></div>}
            {bd.length > 0 && (
              <div className={s.lb}>
                <span className={s.lab}>{t('Рейтинг моделей', 'Model ranking')}</span>
                {rows.map(r => { const [id, v] = bd[r], m = modelById(id), me = id === modelId; return (
                  <button key={id} type="button" className={s.lbRow} style={me ? { background: 'rgba(59,91,253,0.08)' } : undefined} onClick={() => onModel(id)}>
                    <span className={s.rank}>{r + 1}</span>
                    <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}><span className={s.lbName}>{m?.name ?? id}</span><span className={s.lbOrg}>{m ? m.orgName : ''}</span></span>
                    <span className={s.bar}><i style={{ width: Math.max(3, (v - floor(x.key)) / (top - floor(x.key)) * 100).toFixed(1) + '%', background: r < 3 ? '#3b5bfd' : 'rgba(59,91,253,0.38)' }} /></span>
                    <span className={s.lbV}>{fmt(x.key, v, true)}</span>
                  </button>
                ); })}
                {bd.length > lim && <button type="button" className={s.more} onClick={() => setAll(a => !a)}>{all ? t('Показать первые 10', 'Show top 10') : t('Показать все ', 'Show all ') + bd.length}</button>}
              </div>
            )}
            {(mechs.length > 0 || tests.length > 0) && (
              <div className={s.sec}>
                <span className={s.lab}>Minders Benchmark</span>
                {mechs.map(r => <Link key={r.other.key} className={s.rel} to={`${ROUTES.bench.root}?m=${r.other.key}#chain`}><small>{t('механизм отказа:', 'failure mechanism:')}</small> {pick(r.other.title)}</Link>)}
                {tests.map(r => <Link key={r.other.key} className={s.rel} to={ROUTES.bench.test(r.other.key)}><small>{t('проверяется тестом:', 'checked by the test:')}</small> {pick(r.other.title)}</Link>)}
              </div>
            )}
            {near.length > 0 && (
              <div className={s.sec}>
                <span className={s.lab}>{t('Рядом в атласе', 'Nearby in the atlas')}</span>
                {near.slice(0, 8).map((r, k) => <button key={k} type="button" className={s.rel} onClick={() => onOpen(tagSection(r.other.tag), r.other.key)}><small>{(r.dir === 'out' ? PHRASE : PHRASE_IN)[r.pred]?.[li] ?? ''}</small> {pick(r.other.title)}</button>)}
              </div>
            )}
            <div className={s.foot}>
              <div className={s.srcs}>
                <span className={s.lab}>{t('Источники', 'Sources')}</span>
                {x.sources.map((src, k) => <a key={k} className={s.src} href={src.url} target="_blank" rel="noopener">{src.title || src.url}</a>)}
                {!x.sources.length && <span className={s.by} style={{ margin: 0 }}>{t('Источник пока не записан.', 'No source recorded yet.')}</span>}
              </div>
              {tags.length > 0 && <div className={s.tags}>{tags.map(g => <span key={g}>{g}</span>)}</div>}
            </div>
            {section !== 'glossary' && (
              <div className={s.nav}>
                <button type="button" disabled={!older} onClick={() => older && onPick(older.key)}>← {t('раньше', 'earlier')}</button>
                <button type="button" disabled={!newer} onClick={() => newer && onPick(newer.key)}>{t('позже', 'later')} →</button>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}
