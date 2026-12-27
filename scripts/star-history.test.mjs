import { expect, it } from 'vitest';
import { starHistoryFromWeeks } from './star-history.mjs';

it('accumulates newest-first weekly buckets into daily totals', () => {
  expect(starHistoryFromWeeks([
    { week: 1797120000, total: 2, days: [2, 0, 0, 0, 0, 0, 0] },
    { week: 1796515200, total: 1, days: [0, 0, 0, 1, 0, 0, 0] },
  ])).toEqual({ '2026-12-09': 1, '2026-12-13': 3 });
  expect(starHistoryFromWeeks([])).toEqual({});
});
