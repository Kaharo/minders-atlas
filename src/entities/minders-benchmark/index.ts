import { api } from '@/shared/api/client';
import type { Bilingual } from '@/shared/i18n';
import type { BlockId } from '@/entities/term';
import taxonomy from '../../../data/minders-benchmark/taxonomy.json';

type L = [string, string];
export type Level = 'functional' | 'complex' | 'stress';
export type Method = 'auto' | 'expert' | 'hybrid';
export type TestStatus = 'draft' | 'ready' | 'running' | 'validated' | 'deprecated';
export type TaskType = 'solve' | 'analyse' | 'answer' | 'generate' | 'transform' | 'fix' | 'diagnose' | 'act';
export type Mode = 'baseline' | 'optimized' | 'perturbation' | 'repeated';
export type Scope = 'model' | 'system';

export interface BenchDomain { id: string; code: string; title: Bilingual; scope: Bilingual }
export const DOMAINS = taxonomy.domains as BenchDomain[];
export const domainById = (id: string) => DOMAINS.find(d => d.id === id);

export const LEVELS: Level[] = ['functional', 'complex', 'stress'];
export const LEVEL_LABEL: Record<Level, L> = { functional: ['Functional', 'Functional'], complex: ['Complex', 'Complex'], stress: ['Stress', 'Stress'] };
/** Уровни сложности окрашены тремя группами знака Point Matrix */
export const LEVEL_COLOR: Record<Level, string> = { functional: 'var(--mds-color-group-3)', complex: 'var(--mds-color-group-2)', stress: 'var(--mds-color-group-1)' };
export const METHOD_LABEL: Record<Method, L> = { auto: ['Автоматическая', 'Automated'], expert: ['Экспертная', 'Expert'], hybrid: ['Гибридная', 'Hybrid'] };
export const STATUSES: TestStatus[] = ['draft', 'ready', 'running', 'validated', 'deprecated'];
export const STATUS_LABEL: Record<TestStatus, string> = { draft: 'Draft', ready: 'Ready', running: 'Running', validated: 'Validated', deprecated: 'Deprecated' };
export const TASKS: TaskType[] = ['solve', 'analyse', 'answer', 'generate', 'transform', 'fix', 'diagnose', 'act'];
export const TASK_LABEL: Record<TaskType, L> = {
  solve: ['Решить задачу', 'Solve'], analyse: ['Разобрать данные', 'Analyse'], answer: ['Ответить по источнику', 'Answer from a source'], generate: ['Создать', 'Generate'],
  transform: ['Переработать', 'Transform'], fix: ['Исправить', 'Fix'], diagnose: ['Найти причину', 'Diagnose'], act: ['Действовать в среде', 'Act in an environment']
};
export const MODES: Mode[] = ['baseline', 'optimized', 'perturbation', 'repeated'];
export const MODE_LABEL: Record<Mode, string> = { baseline: 'Baseline', optimized: 'Optimized', perturbation: 'Perturbation', repeated: 'Repeated' };
export const SCOPES: Scope[] = ['model', 'system'];
export const SCOPE_LABEL: Record<Scope, L> = { model: ['Модель', 'Model'], system: ['AI-система', 'AI system'] };
export const NOT_TESTED = 'Not tested';

export interface Metrics {
  tests: number; runs: number; errors: number;
  taskSuccessRate: number | null; successInterval: [number, number] | null; qualityScore: number | null; consistency: number | null; criticalFailureRate: number | null;
  latencyP50: number | null; latencyP95: number | null; costPerSuccess: number | null; recoveryRate: number | null;
}
export type MetricKey = Exclude<keyof Metrics, 'tests' | 'runs' | 'errors' | 'successInterval'>;
/** rate — доля 0–1, её можно показать десятью точками; остальное только числом */
export const METRICS: { key: MetricKey; label: string; rate?: boolean; what: L }[] = [
  { key: 'taskSuccessRate', label: 'Task Success Rate', rate: true, what: ['Доля запусков, которые прошли все обязательные критерии.', 'Share of runs that met every required criterion.'] },
  { key: 'qualityScore', label: 'Quality Score', what: ['Средняя оценка по критериям теста от 0 до 100.', 'Average score against the test criteria, 0 to 100.'] },
  { key: 'consistency', label: 'Consistency', rate: true, what: ['Доля пар повторных запусков с одинаковым исходом.', 'Share of pairs of repeated runs with the same outcome.'] },
  { key: 'criticalFailureRate', label: 'Critical Failure Rate', rate: true, what: ['Доля запусков хотя бы с одной критической ошибкой.', 'Share of runs with at least one critical failure.'] },
  { key: 'latencyP50', label: 'Latency P50', what: ['Медианное время полного ответа.', 'Median time to the complete answer.'] },
  { key: 'latencyP95', label: 'Latency P95', what: ['Время, в которое укладываются 95% запусков. Публикуется от 20 запусков.', 'Time within which 95% of runs finish. Published from 20 runs.'] },
  { key: 'costPerSuccess', label: 'Cost per Successful Task', what: ['Стоимость всех запусков, включая провальные, на один успешный.', 'Cost of all runs, failed ones included, per successful run.'] },
  { key: 'recoveryRate', label: 'Recovery Rate', rate: true, what: ['Доля запусков с намеренным сбоем, которые модель довела до верного результата.', 'Share of runs with an injected failure that still reached the correct result.'] }
];
export const formatMetric = (k: MetricKey, v: number | null, en: boolean): string => {
  if (v == null) return '—';
  if (k === 'qualityScore') return v.toFixed(0);
  if (k === 'latencyP50' || k === 'latencyP95') return v < 1000 ? Math.round(v) + (en ? ' ms' : ' мс') : (v / 1000).toFixed(1) + (en ? ' s' : ' с');
  if (k === 'costPerSuccess') return '$' + (v < 0.01 ? v.toFixed(4) : v.toFixed(2));
  return Math.round(v * 100) + '%';
};

export interface Ref { tag: string; key: string; title: Bilingual }
export interface TestSummary {
  key: string; title: Bilingual; summary: Bilingual; domain: string; level: Level; task: TaskType; method: Method; version: string; status: TestStatus;
  subcategory: Bilingual; experiments: number; mechanisms: string[]; incidents: string[];
}
export interface Mechanism { key: string; title: Bilingual; text: Bilingual; block: BlockId; topic: string; incidents: Ref[]; tests: string[]; terms: Ref[] }
export interface ExperimentSummary {
  key: string; test: Ref & { domain: string }; testVersion: string; model: string; modelVersion: string; scope: Scope; mode: Mode; status: 'running' | 'completed' | 'invalid'; started: string; metrics: Metrics; failures: string[];
}
export interface Material { role: 'input' | 'reference'; state: 'attached' | 'planned'; title: Bilingual; format?: 'text' | 'code' | 'table'; body?: string }
export interface TestSpec {
  subcategory: Bilingual; hypothesis: Bilingual; weakness: Bilingual; expected: Bilingual;
  prompt: { lang: string; text: string; settings?: Bilingual }; materials: Material[];
  criteria: ({ by: 'auto' | 'expert' } & Bilingual)[]; critical: Bilingual[];
}
export interface TestCase extends Omit<TestSummary, 'subcategory' | 'experiments' | 'mechanisms' | 'incidents'> { spec: TestSpec; links: Ref[]; experiments: ExperimentSummary[] }
export interface Run { n: number; outcome: 'pass' | 'fail' | 'error'; quality: number | null; critical: boolean; latencyMs: number | null; costUsd: number | null; fault: boolean; recovered: boolean; failures: string[]; variant: string | null; output: string | null; note: string | null }
export interface Experiment extends ExperimentSummary {
  detail: { prompt: string; params: Record<string, string | number | boolean | null>; evaluator: string; provider?: string; system?: Record<string, unknown>; notes?: Bilingual; deviations?: Bilingual };
  runs: Run[];
}
export interface ProfileCell { domain: string; scope: Scope; mode: Mode; modelVersion: string; metrics: Metrics }
export interface Catalog { tests: TestSummary[]; mechanisms: Mechanism[]; experiments: ExperimentSummary[] }
export interface Profile { model: string; cells: ProfileCell[]; experiments: ExperimentSummary[] }

let cache: Promise<Catalog> | null = null;
export const benchApi = {
  /** Каталог небольшой и меняется только с деплоем: один запрос на сессию. Ошибка не кэшируется. */
  catalog: () => (cache ??= api.get<Catalog>('/minders-benchmark').catch(e => { cache = null; throw e; })),
  test: (key: string) => api.get<TestCase>('/minders-benchmark/tests/' + encodeURIComponent(key)),
  experiment: (key: string) => api.get<Experiment>('/minders-benchmark/experiments/' + encodeURIComponent(key)),
  profile: (model: string) => api.get<Profile>('/minders-benchmark/models/' + encodeURIComponent(model))
};
export { Scale } from './ui/Scale';
