export type GuideStatus = 'draft' | 'published';

export interface GuideKeyFact {
  label: string;
  value: string;
}

export interface GuideFAQ {
  question: string;
  answer: string;
}

export interface GuideFrontmatter {
  title: string;
  metaTitle?: string;
  slug: string;
  category: string;
  description: string;
  status: GuideStatus;
  datePublished: string;
  dateModified: string;
  verifiedOn?: string;
  author: string;
  tags: string[];
  relatedSlugs: string[];
  keyFacts?: GuideKeyFact[];
  faqs?: GuideFAQ[];
}

export interface GuideArticle {
  frontmatter: GuideFrontmatter;
  content: string;
}
