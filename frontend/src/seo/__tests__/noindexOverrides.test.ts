import { describe, it, expect } from 'vitest';
import {
  REVERSIBLE_NOINDEX_FLAGS,
  isReversibleNoindex,
  getReversibleRobotsDirective,
} from '../noindexOverrides';

describe('Reversible Single-Flag Noindex Overrides', () => {
  it('contains exact 7 sitemap-excluded routes controllable by one flag each', () => {
    expect(Object.keys(REVERSIBLE_NOINDEX_FLAGS).sort()).toEqual([
      '/colleges/data-and-methods',
      '/feedback',
      '/paper-requests',
      '/papers/gate-cs-2025',
      '/papers/jee-advanced-2024',
      '/papers/neet-ug-2025',
      '/papers/upsc-prelims-2025',
    ]);
    for (const p of Object.keys(REVERSIBLE_NOINDEX_FLAGS)) {
      expect(isReversibleNoindex(p)).toBe(true);
      expect(getReversibleRobotsDirective(p)).toBe('noindex, follow');
    }
    expect(isReversibleNoindex('/about')).toBe(false);
    expect(getReversibleRobotsDirective('/about')).toBe('index, follow');
  });

  it('reverses directives cleanly when a single flag is flipped false', () => {
    const prev = REVERSIBLE_NOINDEX_FLAGS['/feedback'];
    try {
      REVERSIBLE_NOINDEX_FLAGS['/feedback'] = false;
      expect(isReversibleNoindex('/feedback')).toBe(false);
      expect(getReversibleRobotsDirective('/feedback')).toBe('index, follow');
    } finally {
      REVERSIBLE_NOINDEX_FLAGS['/feedback'] = prev;
    }
  });
});
