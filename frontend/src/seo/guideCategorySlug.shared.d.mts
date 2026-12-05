export interface GuideCategoryDescriptor {
  name: string;
  slug: string;
  description: string;
}

export const GUIDE_CATEGORIES: GuideCategoryDescriptor[];

export function slugifyGuideCategory(category: string): string;
export function resolveGuideCategory(
  slugOrName: string,
  categories?: string[]
): GuideCategoryDescriptor | null;
