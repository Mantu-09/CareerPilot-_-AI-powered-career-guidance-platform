import { describe, it, expect } from 'vitest';
import indexableColleges from '../indexable-colleges.json';

describe('indexable-colleges identity consistency', () => {
  it('ensures every college name retains at least one significant slug token', () => {
    const stopwords = new Set(['of', 'and', 'the', 'for', 'in', 'at', 'to', 'on']);
    const mismatches = (indexableColleges as Array<{ slug: string; name: string }>).filter((college) => {
      const tokens = college.slug.split('-').filter((t) => t.length > 2 && !stopwords.has(t));
      if (tokens.length === 0) return false;
      const lowerName = college.name.toLowerCase();
      return tokens.filter((t) => lowerName.includes(t)).length === 0;
    });

    expect(mismatches).toEqual([]);
  });

  it('has the corrected AIIMS Delhi name for slug all-india-institute-of-medical-sciences-delhi', () => {
    const aiims = (indexableColleges as Array<{ slug: string; name: string }>).find(
      (c) => c.slug === 'all-india-institute-of-medical-sciences-delhi'
    );
    expect(aiims).toBeDefined();
    expect(aiims?.name).toBe('All India Institute of Medical Sciences, Delhi');
  });
});
