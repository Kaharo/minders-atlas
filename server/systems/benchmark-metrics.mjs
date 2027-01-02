// Метрики Minders Benchmark. Чистые функции над запусками; правила описаны в разделе «Методология».
// Запуск: { test, outcome: 'pass' | 'fail' | 'error', quality, critical, latencyMs, costUsd, fault, recovered }
// Если данных для метрики нет, возвращается null: интерфейс показывает «Not tested», а не ноль.

/** P95 на малой выборке равен максимуму, поэтому до этого числа запусков он не публикуется. */
export const P95_MIN_RUNS = 20;

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const num = (v) => typeof v === 'number' && Number.isFinite(v);
/** Перцентиль методом ближайшего ранга. */
export const percentile = (xs, p) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.max(0, Math.ceil(p * s.length) - 1)]; };
/** Доля совпавших пар исходов: 1 — все запуски закончились одинаково. Нужно не меньше двух запусков. */
export const agreement = (runs) => { const n = runs.length, k = runs.filter(r => r.outcome === 'pass').length; return n < 2 ? null : (k * (k - 1) + (n - k) * (n - k - 1)) / (n * (n - 1)); };
/** 95-процентный интервал Уилсона для доли успехов. */
export const wilson = (k, n) => {
  if (!n) return null;
  const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)];
};

/**
 * Сводка по запускам одной модели в одном режиме и на одном уровне (модель или система).
 * Доли сначала считаются по каждому тесту, потом усредняются: тест с сотней запусков не перевешивает тест с десятью.
 * Запуски с outcome 'error' (сбой стенда, а не модели) не входят в метрики и показаны отдельно.
 */
export function summarize(runs) {
  const valid = runs.filter(r => r.outcome !== 'error');
  const groups = new Map();
  for (const r of valid) groups.set(r.test, [...(groups.get(r.test) ?? []), r]);
  const g = [...groups.values()];
  const perTest = (f) => mean(g.map(f).filter(num));
  const pass = valid.filter(r => r.outcome === 'pass').length;
  const lat = valid.map(r => r.latencyMs).filter(num);
  // провальные запуски тоже стоят денег, сбои стенда — нет
  const cost = valid.length > 0 && valid.every(r => num(r.costUsd)) ? valid.reduce((a, r) => a + r.costUsd, 0) : null;
  return {
    tests: g.length, runs: valid.length, errors: runs.length - valid.length,
    taskSuccessRate: perTest(x => x.filter(r => r.outcome === 'pass').length / x.length),
    successInterval: g.length === 1 ? wilson(pass, valid.length) : null,
    qualityScore: perTest(x => mean(x.map(r => r.quality).filter(num))),
    consistency: perTest(agreement),
    criticalFailureRate: perTest(x => x.filter(r => r.critical).length / x.length),
    latencyP50: percentile(lat, 0.5),
    latencyP95: lat.length >= P95_MIN_RUNS ? percentile(lat, 0.95) : null,
    costPerSuccess: cost != null && pass > 0 ? cost / pass : null,
    recoveryRate: perTest(x => { const f = x.filter(r => r.fault); return f.length ? f.filter(r => r.recovered).length / f.length : null; })
  };
}
