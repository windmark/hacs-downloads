export function parseGitHubStarCount(value: unknown): number | null {
  if (!value || typeof value !== 'object') return null;
  const count = (value as { stargazers_count?: unknown }).stargazers_count;
  return typeof count === 'number' && Number.isSafeInteger(count) && count >= 0 ? count : null;
}

export function formatGitHubStarCount(value: number) {
  return new Intl.NumberFormat('en', {
    maximumFractionDigits: value >= 10_000 ? 0 : 1,
    notation: value >= 1_000 ? 'compact' : 'standard',
  }).format(value);
}

/** Loads every release page. `response` is the last one received, so callers can inspect a failure. */
export async function fetchAllReleases<T>(repositoryApiUrl: string, options: RequestInit) {
  const releases: T[] = [];
  for (let page = 1; ; page += 1) {
    const response = await fetch(`${repositoryApiUrl}/releases?per_page=100&page=${page}`, options);
    if (!response.ok) return { response, releases };
    const batch = await response.json() as T[];
    releases.push(...batch);
    if (batch.length < 100) return { response, releases };
  }
}
