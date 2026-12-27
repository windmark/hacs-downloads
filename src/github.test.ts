import { describe, expect, it, vi } from 'vitest';
import { fetchAllReleases, formatGitHubStarCount, parseGitHubStarCount } from './github';

describe('parseGitHubStarCount', () => {
  it.each([
    [{ stargazers_count: 0 }, 0],
    [{ stargazers_count: 33 }, 33],
    [{ stargazers_count: 12_345 }, 12_345],
  ])('accepts a non-negative integer from GitHub', (payload, expected) => {
    expect(parseGitHubStarCount(payload)).toBe(expected);
  });

  it.each([
    null,
    {},
    { stargazers_count: -1 },
    { stargazers_count: 3.5 },
    { stargazers_count: '33' },
  ])('rejects missing or malformed repository data', (payload) => {
    expect(parseGitHubStarCount(payload)).toBeNull();
  });
});

describe('formatGitHubStarCount', () => {
  it('keeps small counts exact', () => {
    expect(formatGitHubStarCount(999)).toBe('999');
  });

  it('compacts four-digit counts for the header', () => {
    expect(formatGitHubStarCount(1_250)).toBe('1.3K');
  });

  it('avoids decimals for five-digit counts', () => {
    expect(formatGitHubStarCount(12_345)).toBe('12K');
  });
});

describe('fetchAllReleases', () => {
  it('combines pages and reports a failing page', async () => {
    const page = (length: number) => new Response(JSON.stringify(Array.from({ length }, () => ({}))));
    const fetchMock = vi.fn().mockResolvedValueOnce(page(100)).mockResolvedValueOnce(page(59));
    vi.stubGlobal('fetch', fetchMock);
    expect((await fetchAllReleases('https://api.example', {})).releases).toHaveLength(159);
    expect(fetchMock).toHaveBeenLastCalledWith('https://api.example/releases?per_page=100&page=2', {});

    fetchMock.mockResolvedValueOnce(page(100)).mockResolvedValueOnce(new Response('{}', { status: 403 }));
    expect((await fetchAllReleases('https://api.example', {})).response.status).toBe(403);
    vi.unstubAllGlobals();
  });
});
