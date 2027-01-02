// Minders Benchmark: собственные диагностические тесты, эксперименты и отдельные запуски.
// Тест и эксперимент — сущности с компонентами; запуск — многозначный компонент эксперимента.
// Метрики не хранятся: они считаются из запусков (server/systems/benchmark-metrics.mjs), поэтому разойтись с данными не могут.
// Связи «инцидент → механизм → тест» лежат в общей таблице c_relation.
export const sql = `
CREATE TABLE IF NOT EXISTS c_mbtest (
  entity  INTEGER PRIMARY KEY REFERENCES entity(id) ON DELETE CASCADE,
  domain  TEXT NOT NULL,
  level   TEXT NOT NULL,
  task    TEXT NOT NULL,
  method  TEXT NOT NULL,
  version TEXT NOT NULL,
  spec    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS c_mbtest_domain ON c_mbtest(domain);

CREATE TABLE IF NOT EXISTS c_experiment (
  entity        INTEGER PRIMARY KEY REFERENCES entity(id) ON DELETE CASCADE,
  test          INTEGER NOT NULL REFERENCES entity(id) ON DELETE CASCADE,
  test_version  TEXT NOT NULL,
  model         TEXT NOT NULL,
  model_version TEXT NOT NULL,
  scope         TEXT NOT NULL,
  mode          TEXT NOT NULL,
  started       TEXT NOT NULL,
  detail        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS c_experiment_test ON c_experiment(test);
CREATE INDEX IF NOT EXISTS c_experiment_model ON c_experiment(model);

CREATE TABLE IF NOT EXISTS c_run (
  entity     INTEGER NOT NULL REFERENCES entity(id) ON DELETE CASCADE,
  n          INTEGER NOT NULL,
  outcome    TEXT NOT NULL,
  quality    REAL,
  critical   INTEGER NOT NULL DEFAULT 0,
  latency_ms INTEGER,
  cost_usd   REAL,
  fault      INTEGER NOT NULL DEFAULT 0,
  recovered  INTEGER NOT NULL DEFAULT 0,
  detail     TEXT NOT NULL DEFAULT '{}',
  PRIMARY KEY (entity, n)
);
`;
