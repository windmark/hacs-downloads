import { parseGitHubStarCount } from './github';

export type ReleaseMetric = {
  version: string;
  downloads: number;
  publishedAt: string;
  size: number;
  url: string;
  prerelease: boolean;
  assets?: Record<string, {
    downloads: number;
    size: number;
  }>;
  reactions?: { total: number; positive: number; negative: number };
};

export type DashboardSnapshot = {
  releases: ReleaseMetric[];
  stars?: number;
  updatedAt: string;
};
export const RATE_LIMIT_RESET_KEY = 'hacs-downloads-rate-limit-reset-v1';

export function snapshotCacheKey(projectId: string) {
  return `hacs-downloads-snapshot-${projectId}-v4`;
}

export function readRateLimitReset(): number | null {
  try {
    const resetAt = Number(window.localStorage.getItem(RATE_LIMIT_RESET_KEY));
    if (Number.isFinite(resetAt) && resetAt > Date.now()) return resetAt;
    window.localStorage.removeItem(RATE_LIMIT_RESET_KEY);
  } catch {
    // Rate-limit backoff still works for the current page without storage.
  }
  return null;
}

export function readCachedSnapshot(projectId: string): DashboardSnapshot | null {
  try {
    const cached = window.localStorage.getItem(snapshotCacheKey(projectId));
    if (!cached) return null;
    const snapshot = JSON.parse(cached) as DashboardSnapshot;
    if (!Array.isArray(snapshot.releases) || Number.isNaN(Date.parse(snapshot.updatedAt))) return null;
    if (snapshot.stars !== undefined && parseGitHubStarCount({ stargazers_count: snapshot.stars }) === null) return null;
    const isValid = snapshot.releases.every((release) => (
      typeof release.version === 'string'
      && typeof release.downloads === 'number'
      && typeof release.publishedAt === 'string'
      && typeof release.size === 'number'
      && typeof release.url === 'string'
      && typeof release.prerelease === 'boolean'
      && (release.assets === undefined || (
        release.assets !== null
        && typeof release.assets === 'object'
        && Object.values(release.assets).every((asset) => (
          typeof asset.downloads === 'number'
          && typeof asset.size === 'number'
        ))
      ))
    ));
    return isValid ? snapshot : null;
  } catch {
    return null;
  }
}
