import { expect, it } from 'vitest';
import { buildGrowthSeries, calculateMetricGrowth } from './growth';

it('reports the real length of a daily interval', () => {
  const snapshot = (capturedAt: string, total: number) => ({ capturedAt, projects: { p: { total, releases: {} } } });
  const history = { schemaVersion: 1 as const, snapshots: [snapshot('2026-12-26T11:00:00Z', 10), snapshot('2026-12-27T22:00:00Z', 30)] };
  expect(calculateMetricGrowth(history, 'p', (project) => project.total).day).toMatchObject({ absolute: 20, hours: 35 });
  expect(buildGrowthSeries(history, 'p', 'daily', (project) => project.total)).toMatchObject([{ value: 20, hours: 35 }]);
});
