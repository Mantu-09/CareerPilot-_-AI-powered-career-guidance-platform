import overrides from './noindexOverrides.cjs';

export const REVERSIBLE_NOINDEX_FLAGS: Record<string, boolean> =
  overrides.REVERSIBLE_NOINDEX_FLAGS;

export function isReversibleNoindex(pathname: string): boolean {
  return overrides.isReversibleNoindex(pathname);
}

export function getReversibleRobotsDirective(pathname: string): 'noindex, follow' | 'index, follow' {
  return overrides.getReversibleRobotsDirective(pathname);
}
