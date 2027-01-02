// data/*.json → проверка структуры. Запуск: node scripts/validate-data.mjs
// Падает с ошибкой, если запись неполная, id повторяется или домен неизвестен.
import { readFile } from 'node:fs/promises';

const read = async (f) => JSON.parse(await readFile('data/' + f + '.json', 'utf8'));
const db = { incidents: await read('incidents'), glossary: await read('glossary'), research: await read('research'), scores: await read('scores') };

export const DOMAINS = {
  incidents: ['prompting', 'context', 'knowledge', 'memory', 'tools', 'agents', 'evaluation', 'guardrails', 'observability', 'deployment', 'optimization', 'security'],
  glossary: ['d_models', 'd_context', 'd_runtime', 'd_quality', 'd_trust'],
  research: ['d_models', 'd_context', 'd_runtime', 'd_quality', 'd_trust']
};
const KINDS = { glossary: ['technique', 'product', 'standard', 'concept'], research: ['study', 'report'] };
const COURSE = ['basics', 'prompt', 'evals', 'verify', 'scale', 'landscape'];
const errs = [], need = (c, m) => { if (!c) errs.push(m); };
const date = (d) => /^\d{4}-(0[1-9]|1[0-2])$/.test(d || '');
const src = (x, w) => need(Array.isArray(x.sources) && x.sources.length && x.sources.every(s => s.t && /^https?:\/\//.test(s.u || '')), w + ': нужен хотя бы один источник с t и https-ссылкой u');

const seen = new Set();
for (const x of db.incidents) {
  const w = 'incidents/' + x.id;
  need(x.id && !seen.has('i:' + x.id), w + ': пустой или повторный id'); seen.add('i:' + x.id);
  need(DOMAINS.incidents.includes(x.domain), w + ': неизвестный domain ' + x.domain);
  need(date(x.date), w + ': date в формате ГГГГ-ММ');
  need([1, 2, 3].includes(x.sev), w + ': sev 1–3');
  for (const k of ['kind', 'where', 'title', 'text', 'response']) need(x[k], w + ': нет поля ' + k);
  src(x, w);
}
for (const sec of ['glossary', 'research']) for (const x of db[sec]) {
  const w = sec + '/' + x.id;
  need(x.id && !seen.has(sec + ':' + x.id), w + ': пустой или повторный id'); seen.add(sec + ':' + x.id);
  need(DOMAINS[sec].includes(x.domain), w + ': неизвестный domain ' + x.domain);
  need(KINDS[sec].includes(x.kind), w + ': kind из ' + KINDS[sec].join('/'));
  need(date(x.date) || (sec === 'glossary' && (!x.date || /^\d{4}$/.test(x.date))), w + ': date в формате ГГГГ-ММ' + (sec === 'glossary' ? ', ГГГГ или пусто' : ''));
  need(x.ru && x.ru.title && x.ru.text, w + ': нет ru.title / ru.text');
  if (sec === 'research') { need(COURSE.includes(x.course), w + ': course из ' + COURSE.join('/')); need(['draft', 'supported'].includes(x.status), w + ': status draft/supported'); }
  src(x, w);
}
for (const b of db.scores.benchmarks) need(db.scores.results[b.id], 'scores/' + b.id + ': нет результатов');
for (const [b, r] of Object.entries(db.scores.results)) for (const [m, v] of Object.entries(r)) need(typeof v === 'number' && isFinite(v), 'scores/' + b + '/' + m + ': значение не число');

// ─── Minders Benchmark ──────────────────────────────────────────────────────
const mb = { taxonomy: await read('minders-benchmark/taxonomy'), tests: await read('minders-benchmark/tests'), experiments: await read('minders-benchmark/experiments') };
const { ATLAS_MODELS } = await import('../src/entities/model/lib/registry.js');
const has = (list) => new Set(list.map(x => x.id)), ids = { incidents: has(db.incidents), research: has(db.research), terms: has(db.glossary), mechanisms: has(mb.taxonomy.mechanisms) };
const both = (v, w) => need(v && v.ru && v.en, w + ': нужны ru и en');
const oneOf = (v, list, w) => need(list.includes(v), w + ': «' + v + '», допустимо ' + list.join('/'));
const known = (keys, kind, w) => (keys ?? []).forEach(k => need(ids[kind].has(k), w + ': нет записи ' + kind + '/' + k));
const unique = (list, w) => need(new Set(list.map(x => x.id)).size === list.length, w + ': повторный id');
const domainCode = Object.fromEntries(mb.taxonomy.domains.map(d => [d.id, d.code]));
unique(mb.taxonomy.mechanisms, 'taxonomy/mechanisms'); unique(mb.tests, 'tests'); unique(mb.experiments, 'experiments');
for (const m of mb.taxonomy.mechanisms) { const w = 'mechanisms/' + m.id; oneOf(m.block, DOMAINS.glossary, w + '.block'); both({ ru: m.ru?.title, en: m.en?.title }, w + '.title'); both({ ru: m.ru?.text, en: m.en?.text }, w + '.text'); known(m.incidents, 'incidents', w); known(m.terms, 'terms', w); known(m.research, 'research', w); }
for (const t of mb.tests) {
  const w = 'tests/' + t.id;
  need(domainCode[t.domain], w + ': неизвестный домен ' + t.domain);
  need(new RegExp('^MB-' + domainCode[t.domain] + '-\\d{3}$').test(t.id), w + ': id в формате MB-' + domainCode[t.domain] + '-001');
  need(/^\d+\.\d+$/.test(t.version || ''), w + ': version в формате 0.1');
  oneOf(t.status, ['draft', 'ready', 'running', 'validated', 'deprecated'], w + '.status'); oneOf(t.level, ['functional', 'complex', 'stress'], w + '.level');
  oneOf(t.method, ['auto', 'expert', 'hybrid'], w + '.method'); oneOf(t.task, ['solve', 'analyse', 'answer', 'generate', 'transform', 'fix', 'diagnose', 'act'], w + '.task');
  for (const k of ['title', 'summary', 'subcategory', 'hypothesis', 'weakness', 'expected']) both(t[k], w + '.' + k);
  need(t.prompt?.text && t.prompt?.lang, w + ': нет prompt.text или prompt.lang');
  need(t.criteria?.length, w + ': нет критериев'); (t.criteria ?? []).forEach((c, n) => { both(c, w + '.criteria ' + n); oneOf(c.by, ['auto', 'expert'], w + '.criteria ' + n); });
  need(t.critical?.length, w + ': нет критических ошибок'); (t.critical ?? []).forEach((c, n) => both(c, w + '.critical ' + n));
  (t.materials ?? []).forEach((m, n) => { both(m.title, w + '.materials ' + n); oneOf(m.role, ['input', 'reference'], w + '.materials ' + n); oneOf(m.state, ['attached', 'planned'], w + '.materials ' + n); need(m.state === 'planned' || m.body, w + '.materials ' + n + ': приложен, но пуст'); });
  // тест готов к запуску, только когда все материалы на месте
  need(t.status === 'draft' || t.status === 'deprecated' || !(t.materials ?? []).some(m => m.state === 'planned'), w + ': статус ' + t.status + ' при неприложенных материалах');
  need(t.links?.mechanisms?.length, w + ': нужен хотя бы один механизм отказа');
  for (const k of ['mechanisms', 'incidents', 'research', 'terms']) known(t.links?.[k], k, w);
}
for (const x of mb.experiments) {
  const w = 'experiments/' + x.id, t = mb.tests.find(y => y.id === x.test);
  need(/^EXP-\d{4}-\d{3}$/.test(x.id || ''), w + ': id в формате EXP-2027-001'); need(t, w + ': нет теста ' + x.test); need(t?.status !== 'draft', w + ': тест в статусе draft, эксперимент по нему не публикуется');
  need(ATLAS_MODELS.byModel[x.model], w + ': модели ' + x.model + ' нет в реестре'); need(x.testVersion && x.modelVersion && x.prompt && x.params && x.evaluator, w + ': нужны testVersion, modelVersion, prompt, params, evaluator');
  oneOf(x.scope, ['model', 'system'], w + '.scope'); oneOf(x.mode, ['baseline', 'optimized', 'perturbation', 'repeated'], w + '.mode'); oneOf(x.status, ['running', 'completed', 'invalid'], w + '.status');
  need(x.scope === 'model' || x.system, w + ': для AI-системы опишите обвязку в поле system'); need(/^\d{4}-\d{2}-\d{2}$/.test(x.started || ''), w + ': started в формате ГГГГ-ММ-ДД'); need(x.runs?.length, w + ': нет запусков');
  (x.runs ?? []).forEach((r, n) => { oneOf(r.outcome, ['pass', 'fail', 'error'], w + '.runs ' + (n + 1)); need(r.quality == null || (r.quality >= 0 && r.quality <= 100), w + '.runs ' + (n + 1) + ': quality 0–100'); need(r.output, w + '.runs ' + (n + 1) + ': нет output (текст ответа или ссылка на файл)'); known(r.failures, 'mechanisms', w); });
}

if (errs.length) { console.error('Ошибки в data/:\n- ' + errs.join('\n- ')); process.exit(1); }
console.log('data/ в порядке:', db.incidents.length, 'инцидентов,', db.glossary.length, 'терминов,', db.research.length, 'исследований,', db.scores.benchmarks.length, 'бенчмарков,', mb.tests.length, 'тестов Minders,', mb.experiments.length, 'экспериментов');
