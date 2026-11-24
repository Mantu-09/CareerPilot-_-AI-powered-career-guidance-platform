export type GuideStatus = 'draft' | 'published';

export interface GuideFrontmatter {
  title: string;
  metaTitle?: string;
  slug: string;
  category: string;
  description: string;
  status: GuideStatus;
  datePublished: string;
  dateModified: string;
  author: string;
  tags: string[];
  relatedSlugs: string[];
}

export interface GuideArticle {
  frontmatter: GuideFrontmatter;
  content: string;
}
