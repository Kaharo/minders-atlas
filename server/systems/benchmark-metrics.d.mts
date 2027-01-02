export interface RunInput { test: string; outcome: 'pass' | 'fail' | 'error'; quality: number | null; critical: boolean; latencyMs: number | null; costUsd: number | null; fault: boolean; recovered: boolean }
export interface Metrics {
  tests: number; runs: number; errors: number;
  taskSuccessRate: number | null; successInterval: [number, number] | null; qualityScore: number | null; consistency: number | null; criticalFailureRate: number | null;
  latencyP50: number | null; latencyP95: number | null; costPerSuccess: number | null; recoveryRate: number | null;
}
export const P95_MIN_RUNS: number;
export function percentile(xs: number[], p: number): number | null;
export function agreement(runs: { outcome: string }[]): number | null;
export function wilson(k: number, n: number): [number, number] | null;
export function summarize(runs: RunInput[]): Metrics;
