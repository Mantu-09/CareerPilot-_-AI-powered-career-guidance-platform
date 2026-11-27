export declare const REVERSIBLE_NOINDEX_FLAGS: Record<string, boolean>;
export declare function isReversibleNoindex(pathname: string): boolean;
export declare function getReversibleRobotsDirective(pathname: string): 'noindex, follow' | 'index, follow';

declare const noindexOverrides: {
  REVERSIBLE_NOINDEX_FLAGS: Record<string, boolean>;
  isReversibleNoindex: typeof isReversibleNoindex;
  getReversibleRobotsDirective: typeof getReversibleRobotsDirective;
};

export default noindexOverrides;
