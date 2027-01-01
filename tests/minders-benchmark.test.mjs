// Метрики и хранилище Minders Benchmark. Запуск: npm test
// Данные в fixtures выдуманы, нужны только для проверки кода и в сборку сайта не попадают.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { createClient } from '@libsql/client';
import { agreement, percentile, summarize, wilson } from '../server/systems/benchmark-metrics.mjs';
import { seedWorld } from '../scripts/lib/seed-world.mjs';

const json = async (f) => JSON.parse(await readFile(new URL('../' + f, import.meta.url), 'utf8'));
const run = (o) => ({ test: 'a', outcome: 'pass', quality: null, critical: false, latencyMs: null, costUsd: null, fault: false, recovered: false, ...o });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('без запусков все метрики пустые, а не нулевые', () => {
  const m = summarize([]);
  for (const k of ['taskSuccessRate', 'qualityScore', 'consistency', 'criticalFailureRate', 'latencyP50', 'latencyP95', 'costPerSuccess', 'recoveryRate']) assert.equal(m[k], null, k);
});
test('сбой стенда не считается провалом модели', () => {
  const m = summarize([run(), run({ outcome: 'error' })]);
  assert.equal(m.taskSuccessRate, 1); assert.equal(m.errors, 1); assert.equal(m.runs, 1);
});
test('тесты входят в долю успеха с равным весом', () => {
  near(summarize([...Array.from({ length: 9 }, () => run()), run({ test: 'b', outcome: 'fail' })]).taskSuccessRate, 0.5);
});
test('стоимость успеха включает провальные запуски; без успехов или без цены её нет', () => {
  near(summarize([run({ costUsd: 1 }), run({ outcome: 'fail', costUsd: 2 })]).costPerSuccess, 3);
  assert.equal(summarize([run({ outcome: 'fail', costUsd: 2 })]).costPerSuccess, null);
  assert.equal(summarize([run({ costUsd: 1 }), run()]).costPerSuccess, null);
});
test('стабильность, перцентили, интервал', () => {
  assert.equal(agreement([run()]), null); assert.equal(agreement([run(), run()]), 1); near(agreement([run(), run(), run({ outcome: 'fail' })]), 1 / 3);
  assert.equal(percentile([4, 1, 3, 2], 0.5), 2);
  assert.equal(summarize(Array.from({ length: 19 }, (_, i) => run({ latencyMs: i }))).latencyP95, null);
  assert.equal(summarize(Array.from({ length: 20 }, (_, i) => run({ latencyMs: i + 1 }))).latencyP95, 19);
  const [lo, hi] = wilson(5, 10); assert.ok(lo > 0.23 && lo < 0.24 && hi > 0.76 && hi < 0.77);
});

test('хранилище: посев, связи с инцидентами, профиль', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'mb-')), out = join(dir, 'api.mjs');
  await build({ stdin: { contents: "export * from './server/systems/minders-benchmark.ts'; export { getEntry } from './server/systems/content.ts'; export { search } from './server/systems/search.ts'; export { World } from './server/ecs/core.ts';", resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'esm', outfile: out, external: ['@libsql/client'], logLevel: 'error' });
  const api = await import(pathToFileURL(out).href), db = createClient({ url: 'file:' + join(dir, 'world.db') }), ctx = { user: null };
  for (const f of ['0001_ecs', '0002_relations', '0003_learning', '0004_minders_benchmark']) await db.executeMultiple((await import(`../migrations/${f}.mjs`)).sql);
  const src = { glossary: await json('data/glossary.json'), research: await json('data/research.json'), incidents: await json('data/incidents.json'), scores: await json('data/scores.json'), relations: await json('data/relations.json'),
    bench: { taxonomy: await json('data/minders-benchmark/taxonomy.json'), tests: await json('data/minders-benchmark/tests.json'), experiments: await json('tests/fixtures/benchmark-experiments.json') } };
  await seedWorld(db, src); await seedWorld(db, src); // повторный посев не дублирует записи
  const w = new api.World(db);

  await t.test('каждый тест из файла доступен без потерь', async () => {
    const c = await api.catalog.run(w, undefined, ctx);
    assert.equal(c.tests.length, src.bench.tests.length); assert.equal(c.mechanisms.length, src.bench.taxonomy.mechanisms.length);
    for (const x of src.bench.tests) {
      const got = await api.getTest.run(w, { key: x.id }, ctx), { id, version, status, title, summary, domain, level, task, method, links, ...spec } = x;
      assert.deepEqual(got.spec, spec); assert.deepEqual([got.key, got.version, got.status, got.domain, got.level, got.task, got.method], [id, version, status, domain, level, task, method]);
      assert.deepEqual({ ...got.title }, title); assert.deepEqual({ ...got.summary }, summary);
      for (const [kind, tag] of [['mechanisms', 'mechanism'], ['incidents', 'incident'], ['research', 'research'], ['terms', 'term']]) assert.deepEqual(got.links.filter(l => l.tag === tag).map(l => l.key).sort(), [...links[kind]].sort(), id + ' ' + kind);
    }
  });
  await t.test('инцидент знает свои механизмы и тесты', async () => {
    const r = await api.getEntry.run(w, { tag: 'incident', key: 'replit-db' }, ctx), keys = (tag) => r.relations.filter(x => x.other.tag === tag).map(x => x.other.key);
    assert.ok(keys('mechanism').includes('silent-failure')); assert.ok(keys('mbtest').includes('MB-AGT-002')); assert.ok(keys('mbtest').length > 1);
  });
  await t.test('профиль: тесты с равным весом, недействительный эксперимент исключён', async () => {
    const p = await api.profile.run(w, { model: 'gpt-oss-120b' }, ctx);
    assert.equal(p.experiments.length, 3); assert.equal(p.cells.length, 1);
    const m = p.cells[0].metrics;
    assert.equal(m.runs, 4); assert.equal(m.errors, 1); near(m.taskSuccessRate, (2 / 3 + 1) / 2); near(m.recoveryRate, 2 / 3); near(m.costPerSuccess, 0.5 / 3);
    const e = await api.getExperiment.run(w, { key: 'EXP-2099-001' }, ctx);
    assert.equal(e.runs.length, 4); assert.deepEqual(e.runs[2].failures, ['silent-failure']); assert.equal(e.detail.prompt, 'FIXTURE');
  });
  await t.test('тест находится общим поиском', async () => {
    const r = await api.search.run(w, { q: 'галоп', limit: 10 }, ctx);
    assert.ok(r.items.some(x => x.tag === 'mbtest' && x.key === 'MB-VID-001'));
  });
  await t.test('удалённый из файла эксперимент исчезает', async () => {
    await seedWorld(db, { ...src, bench: { ...src.bench, experiments: [] } });
    assert.equal((await api.catalog.run(w, undefined, ctx)).experiments.length, 0);
  });
  db.close();
});
