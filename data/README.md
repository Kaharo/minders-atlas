# data/

Единственный источник данных атласа. Правьте эти файлы, не `atlas-db.js`: он собирается из них при каждом деплое (`node scripts/build-data.mjs`), и сборка остановится, если запись неполная.

| Файл | Раздел | Ключевые поля |
|---|---|---|
| `incidents.json` | Инциденты | id, domain (prompting…security), kind, sev 1–3, date ГГГГ-ММ, where, title, text, response, sources |
| `glossary.json` | Термины | id, domain (d_models…d_trust), kind technique/product/standard, date, ru{where,title,text,response}, en{…}, sources |
| `research.json` | Исследования | как glossary + course (модуль программы), status draft/supported |
| `scores.json` | Рейтинги | checked, benchmarks[], results{бенчмарк: {модель: значение}} |
| `minders-benchmark/taxonomy.json` | Minders Benchmark | domains (12), mechanisms: механизм отказа и его связи с incidents, terms, research |
| `minders-benchmark/tests.json` | Тесты | id `MB-КОД-NNN`, version, status draft/ready/running/validated/deprecated, domain, level functional/complex/stress, hypothesis, weakness, prompt, materials, expected, criteria, critical, method, links |
| `minders-benchmark/experiments.json` | Эксперименты | id `EXP-ГГГГ-NNN`, test, testVersion, model, modelVersion, scope model/system, mode baseline/optimized/perturbation/repeated, status, started, prompt, params, evaluator, system, runs[] |

**Эксперименты Minders Benchmark.** Записывайте только настоящие запуски, включая неудачные. Каждый элемент `runs` содержит `outcome` pass/fail/error, `output` и, если измерено, `quality` 0–100, `critical`, `latencyMs`, `costUsd`, `fault`, `recovered`. `error` означает сбой стенда и в метрики не входит. Готовых процентов в файле нет: сайт считает их сам. Эксперимент по тесту в статусе draft проверка не пропустит: сначала переведите тест в ready. Пример формата (выдуманные данные): `tests/fixtures/benchmark-experiments.json`.

Чтобы поправить запись, отредактируйте файл прямо на GitHub (карандаш → Commit). Через минуту изменение будет на сайте.
