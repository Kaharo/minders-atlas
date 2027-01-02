import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useLocale } from '@/shared/i18n';
import { useLoad } from '@/shared/lib/useLoad';
import { plural } from '@/shared/lib/format';
import { BLOCK_BY_ID, BLOCK_DEF, BLOCK_NAME, type BlockId } from '@/entities/term';
import { atlasApi, entryColor, isSection, SECTION_LABEL, SECTION_TAG, type Section } from '@/entities/atlas-entry';
import { modelById, DEFAULT_MODEL, supportFor } from '@/entities/model';
import { loadBenches } from '@/entities/benchmark';
import { useAtlasFilter } from '@/features/atlas-filter';
import { buildHarnessTrace, buildLearnTrace, indexEntries, useTraceRunner, SAMPLES, SAMPLES_EN } from '@/features/trace';
import { ArchMap, type ArchPoint, type HwData } from '@/widgets/arch-map';
import { AtlasMatrix, EntryArticle } from '@/widgets/atlas-matrix';
import { BenchmarkSwitch } from '@/widgets/benchmark-nav';
import { ModelCard } from '@/widgets/model-card';
import { ModelPicker, QuickPick, rememberModel } from '@/widgets/model-picker';
import { PromptBar } from '@/widgets/prompt-bar';
import { LearnPanel } from '@/widgets/learn-panel';
import { GpuStrip } from '@/widgets/gpu-strip';
import s from './AtlasPage.module.css';

const ZONE_G: Record<string, string> = { d_trust: 'trust', d_context: 'context', d_runtime: 'runtime', d_quality: 'quality' };
const useWidth = () => { const [w, setW] = useState(() => window.innerWidth); useEffect(() => { const f = () => setW(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []); return w; };

/** Главный экран атласа: карта архитектуры с записями раздела, запрос через контур, список слева, модель справа, шкала времени снизу. */
export function AtlasPage() {
  const { section, key } = useParams<{ section: string; key?: string }>();
  const nav = useNavigate();
  const { t, locale, pick } = useLocale();
  const li = locale === 'en' ? 1 : 0;
  const f = useAtlasFilter();
  const cw = useWidth();
  const [hw, setHw] = useState<HwData | null>(null);
  const [picker, setPicker] = useState(false);
  const [quick, setQuick] = useState(false);
  const quickClosed = useRef(0); // клик по названию модели при открытом списке закрывает его, а не открывает заново
  const [sheet, setSheet] = useState<'none' | 'blocks' | 'points' | 'model'>('none');
  const simple = true; // режим «Подробно» убран: пример запроса вынесен в отдельный пункт меню
  const [show, setShow] = useState({ list: false, model: false });
  const [hoverZone, setHoverZone] = useState<string | null>(null);
  const tr = useTraceRunner();
  // «Запрос» — отдельный режим карты: путь фразы по шагам. Остальные пункты меню показывают записи своего раздела точками.
  const req = section === 'example' || section === 'request';
  const ok = isSection(section) || req;
  const S = (isSection(section) ? section : 'glossary') as Section;
  const list = useLoad('atlas:' + S, () => atlasApi.list(S), ok);
  const benches = useLoad('benches', loadBenches);
  useEffect(() => { if (ok) document.title = (req ? (li ? 'Example' : 'Пример') : SECTION_LABEL[S][li]) + ' · minders atlas'; }, [S, ok, li, req]);
  useEffect(() => { tr.stop(); }, [S, req]); // eslint-disable-line react-hooks/exhaustive-deps

  const entries = useMemo(() => (list.data ?? []).slice().sort((a, b) => (b.date?.ym ?? '').localeCompare(a.date?.ym ?? '')), [list.data]);
  const counts = useMemo(() => { const c: Record<string, number> = {}; entries.forEach(e => { c[e.domain.domain] = (c[e.domain.domain] ?? 0) + 1; }); return c; }, [entries]);
  // простой режим: точки записей появляются, когда человек открыл список, выбрал область или запись
  const browse = simple && !req;
  const fresh = !!list.data?.length && list.data[0].uid.startsWith(SECTION_TAG[S] + ':');
  // записи разделов живут в матрице слева: на 3D-модели точек записей нет
  const points: ArchPoint[] = useMemo(() => [], []);
  const pointsKey = useMemo(() => S + ':' + locale + ':' + points.length, [S, locale, points.length]);
  const noun = S === 'glossary' ? (li ? ['term', 'terms', 'terms'] : ['термин', 'термина', 'терминов']) : li ? ['incident', 'incidents', 'incidents'] : ['инцидент', 'инцидента', 'инцидентов'];
  const zoneCounts = useMemo(() => Object.keys(ZONE_G).map(k => `${ZONE_G[k]}=${counts[k] ?? 0} ${plural(counts[k] ?? 0, noun as [string, string, string], locale)}`).join(';'), [counts, noun, locale]);
  const modelId = modelById(f.model) ? f.model : DEFAULT_MODEL;
  const support = useMemo(() => supportFor(modelId), [modelId]);
  const index = useMemo(() => indexEntries(entries, locale), [entries, locale]);

  const go = useCallback((k: string | null) => nav(`/atlas/${req ? 'example' : S}${k && !req ? '/' + encodeURIComponent(k) : ''}${location.search}`), [nav, S, req]);
  const goTo = useCallback((sec: Section, k: string) => nav(`/atlas/${sec}/${encodeURIComponent(k)}`), [nav]);
  const onZone = useCallback((z: string) => f.setZone(f.zone === z ? null : z), [f]);
  const onSubmit = useCallback((text: string) => {
    go(null);
    if (req || S === 'glossary') tr.start(buildLearnTrace(text, modelId, locale));
    else { const r = buildHarnessTrace(text, entries, index, locale); tr.start(r.steps, r.hits); }
  }, [S, req, modelId, locale, entries, index, tr, go]);

  const learn = (req || S === 'glossary') && !!tr.steps;
  const sample = (locale === 'en' ? SAMPLES_EN : SAMPLES)[0];
  const preview = useMemo(() => (req ? buildLearnTrace(sample, modelId, locale) : null), [req, sample, modelId, locale]);
  useEffect(() => { if (f.zone) setShow(v => (v.list ? v : { ...v, list: true })); }, [f.zone]);

  if (!ok) return <Navigate to="/atlas/example" replace />;
  const narrow = cw < 760;
  const dock = simple && !narrow, sideW = cw < 1000 ? 272 : cw < 1240 ? 300 : 328;
  const listOn = !narrow && !simple, modelOn = !narrow && !browse && (!simple || show.model), timeOn = false;
  const mxW = sideW - 36;
  const cur = tr.steps && tr.step != null ? tr.steps[tr.step] : null;
  const asideW = !listOn ? 0 : cw < 1000 ? 216 : cw < 1240 ? 250 : 292, leftW = !modelOn ? 0 : cw < 1000 ? 236 : cw < 1240 ? 268 : 304;
  const block = f.zone ? BLOCK_BY_ID[f.zone as BlockId] : null;
  const lvl = f.zone ? support.level[f.zone] : 0;
  const lvlWord = lvl === -1 ? t('не зависит от модели', 'model-independent') : lvl === 2 ? t('зона активна', 'zone active') : lvl === 1 ? t('частичная активация', 'partly active') : t('зона не активирована', 'zone not active');
  const blockEl = block && (
    <div className={s.active} style={simple ? { marginTop: 0, marginBottom: 7 } : undefined}>
      <div className={s.ah}><i style={{ background: block.color, boxShadow: `0 0 8px ${block.color}` }} /><b>{block.label[li]} · {BLOCK_NAME[block.id][li]}</b><button type="button" onClick={() => f.setZone(null)}>{t('сброс', 'reset')}</button></div>
      <div className={s.ad}>{BLOCK_DEF[block.id][li]}</div>
      <div className={s.as}>{lvlWord} · {counts[block.id] ?? 0} {S === 'glossary' ? t('терминов', 'terms') : t('ключ. точек', 'key points')}</div>
    </div>
  );
  const matrixEl = (w: number) => <AtlasMatrix section={S} entries={fresh ? entries : []} ready={fresh} selected={key ?? null} onPick={go} zone={f.zone} onZone={f.setZone} onHoverZone={setHoverZone} width={w} />;
  const articleEl = (style?: React.CSSProperties) => key && <EntryArticle section={S} recordKey={key} entries={entries} modelId={modelId} onPick={go} onOpen={goTo} onModel={id => f.setModel(id)} style={style} />;
  const modelEl = (compact?: boolean) => <ModelCard modelId={modelId} onOpenPicker={() => setPicker(true)} onBench={bid => goTo('benchmarks', bid)} hw={hw} benches={benches.data} compact={compact} />;
  return (
    <div className={s.stage}>
      <ArchMap modelId={modelId} focus={S === 'incidents' ? 'incidents' : S === 'glossary' ? 'learn' : 'glossary'} points={points} pointsKey={pointsKey} selected={key ?? null} hitsKey={tr.hits.map(h => h.id).join(',')} zone={(browse ? hoverZone : null) || f.zone || null} zoneCounts={zoneCounts} supportKey={support.key}
        stepKey={cur?.key ?? null} stepN={tr.runId * 1000 + (tr.step ?? -1)} stepTitle={cur?.title} stepDone={cur?.done} stepColor={cur?.color}
        insetL={dock ? sideW + 34 : asideW ? asideW + 34 : 16} insetR={leftW ? leftW + 34 : 16} insetT={narrow ? (browse ? 16 : tr.steps ? 150 : 124) : browse ? 70 : dock ? 46 : 190} insetB={narrow ? (learn ? 250 : 64) : browse ? 90 : dock ? (cw < 1320 ? 150 : 104) : 104} plain={simple} browse={browse} flat={browse} en={locale === 'en'} hwDock="bottom" hwHidden onPoint={go} onZone={onZone} onHw={setHw} onModelClick={() => (simple ? (performance.now() - quickClosed.current > 350 && setQuick(true)) : setPicker(true))} />
      {!dock && !browse && <PromptBar onSubmit={onSubmit} steps={tr.steps} step={tr.step} open={tr.open} hits={tr.hits} hitLabel={id => { const e = entries.find(x => x.key === id); return e ? { label: pick(e.title).length > 26 ? pick(e.title).slice(0, 25) + '…' : pick(e.title), color: entryColor(e) } : null; }} onHit={go} onJump={tr.jump} onClear={tr.clearHits}
        showSamples={!narrow && cw >= 460} cardBottom={narrow ? 60 : timeOn ? 150 : 60} style={{ top: narrow ? 12 : 92, width: narrow ? 'calc(100% - 36px)' : `min(520px, calc(100% - ${2 * (Math.max(leftW, asideW) + 46)}px))` }} />}
      {list.loading && !list.data && <span className={s.status}>{t('Загружаю записи…', 'Loading entries…')}</span>}
      {list.error && <span className={s.status} style={{ color: '#b91c1c' }}>{list.error}</span>}
      {dock && browse && !narrow && (
        <div className={s.side} style={{ width: sideW }}>
          {S === 'benchmarks' && <BenchmarkSwitch current="external" />}
          {matrixEl(mxW)}
        </div>
      )}
      {dock && browse && !narrow && !key && fresh && <p className={s.hint}>{t('Каждый квадрат слева — одна запись, цвет — блок на схеме. Нажмите на квадрат, чтобы прочитать.', 'Each square on the left is one entry; its colour is a block on the diagram. Click a square to read it.')}</p>}
      {dock && browse && !narrow && articleEl({ position: 'absolute', left: sideW + 34, right: 18, top: 12, bottom: 16, zIndex: 5 })}
      {narrow && browse && <div className={s.stack}>{S === 'benchmarks' && <BenchmarkSwitch current="external" />}{matrixEl(Math.min(cw, 760) - 60)}{articleEl()}</div>}
      {dock && !browse && (
        <div className={s.side} style={{ width: sideW }}>
          <PromptBar onSubmit={onSubmit} steps={tr.steps} step={tr.step} open={tr.open} hits={tr.hits} hitLabel={id => { const e = entries.find(x => x.key === id); return e ? { label: pick(e.title).length > 26 ? pick(e.title).slice(0, 25) + '…' : pick(e.title), color: entryColor(e) } : null; }} onHit={go} onJump={tr.jump} onClear={tr.clearHits}
        showSamples docked paused={tr.paused} onToggle={tr.toggle} preview={preview} onPreview={i => { tr.start(preview!); tr.jump(i); }} detail={learn && cur ? <LearnPanel steps={tr.steps!} step={tr.step!} onClose={tr.stop} bare /> : undefined} />
          {(
            <div className={`${s.answer} ${req ? s.answerUp : ''} ${tr.steps && tr.step === tr.steps.length - 1 ? s.answerOn : ''}`} aria-live="polite">
              <b>{t('Ответ', 'Answer')}</b>
              <span>{!tr.steps ? t('Сюда вернётся ответ, когда запрос пройдёт весь путь.', 'The answer returns here once the request has gone the whole way.') : tr.step === tr.steps.length - 1 ? t('Запрос прошёл весь путь: здесь пользователь получает ответ. Атлас показывает путь запроса, сам текст ответа он не генерирует.', 'The request has gone the whole way: this is where the user gets the answer. The atlas shows the path; it does not generate the answer text.') : t(`Запрос в пути: шаг ${(tr.step ?? 0) + 1} из ${tr.steps.length}.`, `Request in progress: step ${(tr.step ?? 0) + 1} of ${tr.steps.length}.`)}</span>
            </div>
          )}
        </div>
      )}
      {listOn && (
        <div className={s.left} style={{ width: asideW }}>
          {learn && cur ? <LearnPanel steps={tr.steps!} step={tr.step!} onClose={tr.stop} /> : null}
        </div>
      )}
      {modelOn && (
        <div className={`${s.right} ${simple ? s.under : ''}`} style={{ width: leftW }}>
          {modelEl()}
          {!simple && blockEl}
        </div>
      )}
      {!narrow && !timeOn && !browse && hw && <GpuStrip gb={hw.gb} hiddenNote={hw.hid ? hw.head : undefined} style={cw < 1320 ? { left: dock ? sideW + 34 : asideW + 40, right: leftW ? leftW + 40 : 16, bottom: 56 } : { left: dock ? sideW + 190 : asideW + 40, right: leftW ? leftW + 40 : 196 }} />}
      {narrow && !learn && !browse && (
        <div className={s.tabs}>
          {(['blocks', 'points', 'model'] as const).map(k => <button key={k} type="button" className={`${s.tab} ${sheet === k ? s.tabOn : ''}`} onClick={() => setSheet(sheet === k ? 'none' : k)}>{k === 'blocks' ? t('Блоки', 'Blocks') : k === 'points' ? t('Точки', 'Points') : t('Модель', 'Model')}</button>)}
        </div>
      )}
      {narrow && sheet !== 'none' && !learn && !browse && (
        <div className={s.sheet}>
          {sheet === 'points' ? null : sheet === 'model' ? modelEl(true) : (
            <div className={s.active} style={{ marginTop: 0 }}>
              {Object.entries(BLOCK_BY_ID).map(([id, b]) => <button key={id} type="button" className={s.ah} style={{ padding: '7px', borderRadius: 11, background: f.zone === id ? 'rgba(14,18,48,0.05)' : 'transparent' }} onClick={() => onZone(id)}><i style={{ background: b.color }} /><b style={{ fontSize: 12.5, fontWeight: 400 }}>{b.label[li]}</b><span className={s.as}>{counts[id] ?? 0}</span></button>)}
            </div>
          )}
        </div>
      )}
      {narrow && learn && cur && <div className={s.sheet} style={{ bottom: 12 }}><LearnPanel steps={tr.steps!} step={tr.step!} onClose={tr.stop} /></div>}
      {quick && !browse && !narrow && <QuickPick current={modelId} onPick={id => { rememberModel(modelId); rememberModel(id); f.setModel(id); setQuick(false); }} onClose={() => { quickClosed.current = performance.now(); setQuick(false); }} onAll={() => { setQuick(false); setPicker(true); }} onCard={() => { setQuick(false); setShow(v => ({ ...v, model: !v.model })); }} style={{ left: (dock ? sideW + 34 : 16) + (cw - (dock ? sideW + 34 : 16) - (leftW ? leftW + 34 : 16)) / 2, top: 150 }} />}
      {picker && <ModelPicker current={modelId} onPick={id => { rememberModel(modelId); rememberModel(id); f.setModel(id); setPicker(false); }} onClose={() => setPicker(false)} benches={benches.data} benchId={S === 'benchmarks' && key ? key : 'hle'} />}
    </div>
  );
}
