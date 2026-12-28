import { DAY_MS } from './insights';

const HOUR_MS = 60 * 60 * 1000;

export type HistoryProjectSnapshot = {
  total: number;
  releases: Record<string, number>;
  prereleases?: string[];
  assets?: Record<string, number>;
  releaseAssets?: Record<string, Record<string, number>>;
};

type HistorySnapshot = {
  capturedAt: string;
  projects: Record<string, HistoryProjectSnapshot>;
};

export type DownloadHistory = {
  schemaVersion: 1;
  snapshots: HistorySnapshot[];
};

export type GrowthDelta = {
  absolute: number;
  hours: number;
  percentage: number | null;
};

export type MetricGrowth = {
  day: GrowthDelta | null;
  week: GrowthDelta | null;
  capturedAt: string | null;
};

export type GrowthSeriesPoint = {
  capturedAt: string;
  label: string;
  hours: number;
  value: number;
  assets?: Record<string, number>;
};

type GrowthHistoryPoint = {
  capturedAt: string;
  total: number;
  assets?: Record<string, number>;
};

export function isDownloadHistory(value: unknown): value is DownloadHistory {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<DownloadHistory>;
  if (candidate.schemaVersion !== 1 || !Array.isArray(candidate.snapshots)) return false;
  return candidate.snapshots.every((snapshot) => (
    snapshot
    && typeof snapshot === 'object'
    && typeof snapshot.capturedAt === 'string'
    && !Number.isNaN(Date.parse(snapshot.capturedAt))
    && snapshot.projects
    && typeof snapshot.projects === 'object'
  ));
}

export function calculateMetricGrowth(
  history: DownloadHistory | null,
  projectId: string,
  getValue: (snapshot: HistoryProjectSnapshot) => number,
): MetricGrowth {
  const points = (history?.snapshots ?? []).flatMap((snapshot) => {
    const projectSnapshot = snapshot.projects[projectId];
    if (!projectSnapshot) return [];
    const value = getValue(projectSnapshot);
    return Number.isFinite(value) ? [{ capturedAt: snapshot.capturedAt, value }] : [];
  }).sort((a, b) => Date.parse(a.capturedAt) - Date.parse(b.capturedAt));

  const latest = points.at(-1);
  if (!latest) return { day: null, week: null, capturedAt: null };
  const latestTime = Date.parse(latest.capturedAt);

  const calculateDelta = (days: number): GrowthDelta | null => {
    const targetTime = latestTime - days * DAY_MS;
    const baseline = points.slice(0, -1).reduce<(typeof points)[number] | null>((closest, point) => {
      if (Math.abs(Date.parse(point.capturedAt) - targetTime) > 18 * 60 * 60 * 1000) return closest;
      if (!closest) return point;
      return Math.abs(Date.parse(point.capturedAt) - targetTime) < Math.abs(Date.parse(closest.capturedAt) - targetTime) ? point : closest;
    }, null);
    if (!baseline) return null;
    const absolute = latest.value - baseline.value;
    return {
      absolute,
      hours: Math.round((latestTime - Date.parse(baseline.capturedAt)) / HOUR_MS),
      percentage: baseline.value > 0 ? (absolute / baseline.value) * 100 : null,
    };
  };

  return {
    day: calculateDelta(1),
    week: calculateDelta(7),
    capturedAt: latest.capturedAt,
  };
}

export function buildGrowthSeries(
  history: DownloadHistory | null,
  projectId: string,
  period: 'daily' | 'weekly',
  getValue: (snapshot: HistoryProjectSnapshot) => number,
  getAssets?: (snapshot: HistoryProjectSnapshot) => Record<string, number> | undefined,
): GrowthSeriesPoint[] {
  const points: GrowthHistoryPoint[] = (history?.snapshots ?? []).flatMap((snapshot) => {
    const projectSnapshot = snapshot.projects[projectId];
    if (!projectSnapshot) return [];
    const total = getValue(projectSnapshot);
    if (!Number.isFinite(total)) return [];
    const assets = getAssets?.(projectSnapshot);
    return [{ capturedAt: snapshot.capturedAt, total, ...(assets ? { assets } : {}) }];
  }).sort((a, b) => Date.parse(a.capturedAt) - Date.parse(b.capturedAt));
  if (points.length < 2) return [];

  const periodDays = period === 'daily' ? 1 : 7;
  const limit = period === 'daily' ? 14 : 8;
  const series: GrowthSeriesPoint[] = [];
  let endpointIndex = points.length - 1;

  while (endpointIndex > 0 && series.length < limit) {
    const endpoint = points[endpointIndex];
    const targetTime = Date.parse(endpoint.capturedAt) - periodDays * DAY_MS;
    let baselineIndex = -1;
    let baselineDistance = Number.POSITIVE_INFINITY;
    for (let index = 0; index < endpointIndex; index += 1) {
      const distance = Math.abs(Date.parse(points[index].capturedAt) - targetTime);
      if (distance <= 18 * 60 * 60 * 1000 && distance < baselineDistance) {
        baselineIndex = index;
        baselineDistance = distance;
      }
    }
    if (baselineIndex < 0) break;

    const date = new Date(endpoint.capturedAt);
    const baseline = points[baselineIndex];
    const assets = endpoint.assets && baseline.assets
      ? Object.fromEntries(Object.entries(endpoint.assets).map(([assetId, downloads]) => [
          assetId,
          downloads - (baseline.assets?.[assetId] ?? 0),
        ]))
      : undefined;
    series.unshift({
      capturedAt: endpoint.capturedAt,
      label: new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date),
      hours: Math.round((Date.parse(endpoint.capturedAt) - Date.parse(baseline.capturedAt)) / HOUR_MS),
      value: endpoint.total - baseline.total,
      ...(assets ? { assets } : {}),
    });
    endpointIndex = baselineIndex;
  }

  return series;
}
