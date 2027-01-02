// Системы Minders Benchmark: каталог тестов, механизмы отказа, эксперименты, профиль модели.
// Только чтение. Запуск моделей сюда не входит: эксперименты попадают в мир из data/minders-benchmark/experiments.json.
import { defineSystem, fail, type Row, type World } from '../ecs/core';
import { summarize, type Metrics, type RunInput } from './benchmark-metrics.mjs';

const keyOf = (uid: unknown) => String(uid).split(':').slice(1).join(':');
const parse = (v: unknown) => JSON.parse(String(v ?? '{}')) as Record<string, unknown>;
const marks = (xs: unknown[]) => xs.map(() => '?').join(',');
const LINKED = "('term','research','incident','mechanism','mbtest')";

interface Ref { tag: string; key: string; title: { ru: string | null; en: string | null } }
export interface ExperimentSummary {
  key: string; test: Ref & { domain: string }; testVersion: string; model: string; modelVersion: string; scope: string; mode: string; status: string; started: string;
  metrics: Metrics; failures: string[];
}

/** Соседи сущностей по c_relation в обе стороны. */
async function links(w: World, ids: number[]): Promise<Map<number, Ref[]>> {
  const out = new Map<number, Ref[]>();
  if (!ids.length) return out;
  const r = await w.run(
    `SELECT x.me, o.uid, g.tag, t.ru, t.en FROM (SELECT entity AS me, target AS other FROM c_relation WHERE entity IN (${marks(ids)}) UNION SELECT target, entity FROM c_relation WHERE target IN (${marks(ids)})) x
     JOIN entity o ON o.id = x.other JOIN c_tag g ON g.entity = o.id AND g.tag IN ${LINKED} LEFT JOIN c_title t ON t.entity = o.id ORDER BY o.id`, [...ids, ...ids]);
  for (const x of r.rows) { const k = Number(x.me); out.set(k, [...(out.get(k) ?? []), { tag: String(x.tag), key: keyOf(x.uid), title: { ru: x.ru as string | null, en: x.en as string | null } }]); }
  return out;
}

const runOf = (x: Row, test: string): RunInput => ({
  test, outcome: String(x.outcome) as RunInput['outcome'], quality: x.quality == null ? null : Number(x.quality), critical: !!Number(x.critical),
  latencyMs: x.latency_ms == null ? null : Number(x.latency_ms), costUsd: x.cost_usd == null ? null : Number(x.cost_usd), fault: !!Number(x.fault), recovered: !!Number(x.recovered)
});
const failuresOf = (runs: Row[]) => [...new Set(runs.flatMap(r => (parse(r.detail).failures as string[] | undefined) ?? []))];

/** Эксперименты с запусками. Фильтр по тесту и модели. */
async function loadExperiments(w: World, f: { test?: string | null; model?: string | null; key?: string | null }) {
  const where: string[] = ["g.tag = 'experiment'"], args: string[] = [];
  if (f.test) { where.push('te.uid = ?'); args.push('mbtest:' + f.test); }
  if (f.model) { where.push('x.model = ?'); args.push(f.model); }
  if (f.key) { where.push('e.uid = ?'); args.push('experiment:' + f.key); }
  const ex = await w.run(
    `SELECT e.id, e.uid, x.*, te.uid AS test_uid, tt.ru, tt.en, mt.domain AS test_domain, s.status FROM c_experiment x JOIN entity e ON e.id = x.entity JOIN c_tag g ON g.entity = e.id
     JOIN entity te ON te.id = x.test JOIN c_mbtest mt ON mt.entity = te.id LEFT JOIN c_title tt ON tt.entity = te.id LEFT JOIN c_status s ON s.entity = e.id WHERE ${where.join(' AND ')} ORDER BY x.started DESC, e.id DESC`, args);
  const ids = ex.rows.map(r => Number(r.id)), runs = new Map<number, Row[]>();
  if (ids.length) for (const r of (await w.run(`SELECT * FROM c_run WHERE entity IN (${marks(ids)}) ORDER BY entity, n`, ids)).rows) { const k = Number(r.entity); runs.set(k, [...(runs.get(k) ?? []), r as unknown as Row]); }
  return ex.rows.map(r => {
    const rr = runs.get(Number(r.id)) ?? [], test = keyOf(r.test_uid);
    const summary: ExperimentSummary = {
      key: keyOf(r.uid), test: { tag: 'mbtest', key: test, title: { ru: r.ru as string | null, en: r.en as string | null }, domain: String(r.test_domain) }, testVersion: String(r.test_version), model: String(r.model), modelVersion: String(r.model_version),
      scope: String(r.scope), mode: String(r.mode), status: String(r.status ?? 'completed'), started: String(r.started), metrics: summarize(rr.map(x => runOf(x, test))), failures: failuresOf(rr)
    };
    return { summary, detail: parse(r.detail), runs: rr };
  });
}

const TEST_SQL = `SELECT e.id, e.uid, t.ru, t.en, x.ru AS sum_ru, x.en AS sum_en, m.*, s.status FROM c_mbtest m JOIN entity e ON e.id = m.entity LEFT JOIN c_title t ON t.entity = e.id LEFT JOIN c_text x ON x.entity = e.id LEFT JOIN c_status s ON s.entity = e.id`;
const testHead = (r: Row) => ({
  key: keyOf(r.uid), title: { ru: r.ru, en: r.en }, summary: { ru: r.sum_ru, en: r.sum_en }, domain: String(r.domain), level: String(r.level), task: String(r.task), method: String(r.method), version: String(r.version), status: String(r.status)
});

/** Каталог целиком: тесты, механизмы отказа со связями и краткие эксперименты. Одного запроса хватает обзору, библиотеке и сравнению моделей. */
export const catalog = defineSystem<void, { tests: unknown[]; mechanisms: unknown[]; experiments: ExperimentSummary[] }>('benchmark.catalog', async (w) => {
  const [t, m, ex] = await Promise.all([
    w.run(TEST_SQL + ' ORDER BY e.id'),
    w.run(`SELECT e.id, e.uid, t.ru, t.en, x.ru AS text_ru, x.en AS text_en, d.domain, p.topic FROM c_tag g JOIN entity e ON e.id = g.entity LEFT JOIN c_title t ON t.entity = e.id LEFT JOIN c_text x ON x.entity = e.id
           LEFT JOIN c_domain d ON d.entity = e.id LEFT JOIN c_topic p ON p.entity = e.id WHERE g.tag = 'mechanism' ORDER BY e.id`),
    loadExperiments(w, {})
  ]);
  const ln = await links(w, [...t.rows, ...m.rows].map(r => Number(r.id)));
  const keys = (id: unknown, tag: string) => (ln.get(Number(id)) ?? []).filter(x => x.tag === tag).map(x => x.key);
  const tested = new Map<string, number>();
  ex.filter(e => e.summary.status !== 'invalid').forEach(e => tested.set(e.summary.test.key, (tested.get(e.summary.test.key) ?? 0) + 1));
  return {
    tests: t.rows.map(r => ({ ...testHead(r as unknown as Row), subcategory: parse(r.spec).subcategory, experiments: tested.get(keyOf(r.uid)) ?? 0, mechanisms: keys(r.id, 'mechanism'), incidents: keys(r.id, 'incident') })),
    mechanisms: m.rows.map(r => ({
      key: keyOf(r.uid), title: { ru: r.ru, en: r.en }, text: { ru: r.text_ru, en: r.text_en }, block: r.domain, topic: r.topic,
      incidents: (ln.get(Number(r.id)) ?? []).filter(x => x.tag === 'incident'), tests: keys(r.id, 'mbtest'), terms: (ln.get(Number(r.id)) ?? []).filter(x => x.tag === 'term')
    })),
    experiments: ex.map(e => e.summary)
  };
});

/** Тест-кейс целиком: спецификация, связи с атласом, эксперименты. */
export const getTest = defineSystem<{ key: string }, Record<string, unknown>>('benchmark.test', async (w, i) => {
  const r = (await w.run(TEST_SQL + ' WHERE e.uid = ?', ['mbtest:' + i.key])).rows[0] ?? fail(404, 'Тест не найден');
  const [ln, ex] = await Promise.all([links(w, [Number(r.id)]), loadExperiments(w, { test: i.key })]);
  return { ...testHead(r as unknown as Row), spec: parse(r.spec), links: ln.get(Number(r.id)) ?? [], experiments: ex.map(e => e.summary) };
});

/** Эксперимент целиком: отправленный промпт, параметры и каждый запуск. */
export const getExperiment = defineSystem<{ key: string }, Record<string, unknown>>('benchmark.experiment', async (w, i) => {
  const e = (await loadExperiments(w, { key: i.key }))[0] ?? fail(404, 'Эксперимент не найден');
  return { ...e.summary, detail: e.detail, runs: e.runs.map(r => ({ n: Number(r.n), ...runOf(r, e.summary.test.key), ...parse(r.detail) })) };
});

export interface ProfileCell { domain: string; scope: string; mode: string; modelVersion: string; metrics: Metrics }
/** Профиль модели: отдельная сводка на каждое сочетание домена, уровня оценки, режима и версии. Общего балла нет намеренно. */
export const profile = defineSystem<{ model: string }, { model: string; cells: ProfileCell[]; experiments: ExperimentSummary[] }>('benchmark.profile', async (w, i) => {
  const ex = await loadExperiments(w, { model: i.model });
  const cells = new Map<string, { head: Omit<ProfileCell, 'metrics'>; runs: RunInput[] }>();
  for (const e of ex) {
    if (e.summary.status === 'invalid') continue;
    const head = { domain: e.summary.test.domain, scope: e.summary.scope, mode: e.summary.mode, modelVersion: e.summary.modelVersion }, k = JSON.stringify(head);
    const c = cells.get(k) ?? { head, runs: [] };
    c.runs.push(...e.runs.map(r => runOf(r, e.summary.test.key))); cells.set(k, c);
  }
  return { model: i.model, cells: [...cells.values()].map(c => ({ ...c.head, metrics: summarize(c.runs) })), experiments: ex.map(e => e.summary) };
});
