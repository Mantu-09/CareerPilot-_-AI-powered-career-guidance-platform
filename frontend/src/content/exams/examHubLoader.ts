import type { ExamHubDetail } from './examHubData';
import seoMetaJson from './examHubSeoMeta.generated.json';

export interface ExamHubDirectoryItem {
  slug: string;
  name: string;
  shortName: string;
  category: string;
  totalMarks: number;
}

export interface ExamHubSeoSummary extends ExamHubDirectoryItem {
  officialTitle: string;
  tagline: string;
  metaTitle: string;
  metaDescription: string;
  primaryTargetKeyword: string;
  datePublished: string;
  lastUpdated: string;
  faqs: Array<{ question: string; answer: string }>;
}

interface GeneratedSeoMetaBundle {
  directory: ExamHubDirectoryItem[];
  bySlug: Record<string, ExamHubSeoSummary>;
}

const META_BUNDLE = seoMetaJson as GeneratedSeoMetaBundle;

// Lazy per-exam JSON chunk importers (Vite splits each of the 19 hubs into an isolated chunk;
// never eagerly bundled into Homepage, AI Chat, or unrelated exam routes).
const examChunkModules = import.meta.glob('./chunks/*.json') as Record<
  string,
  () => Promise<{ default: ExamHubDetail }>
>;

const memoryCache = new Map<string, ExamHubDetail>();

export function getExamMetaDirectory(): ExamHubDirectoryItem[] {
  return META_BUNDLE.directory;
}

export function getExamMetaSummaryBySlug(slug: string): ExamHubSeoSummary | undefined {
  const clean = (slug || '').toLowerCase().trim();
  return META_BUNDLE.bySlug[clean];
}

/**
 * Synchronous lookup used during:
 * 1. Node SSR prerendering (populated on globalThis.__CP_SSR_EXAM_HUBS__ in entry-server.tsx)
 * 2. Initial client hydration of prerendered /exams/:slug HTML (<script id="__cp-exam-hub-json">)
 * 3. Synchronous unit tests (Vitest sets globalThis.__CP_SSR_EXAM_HUBS__ in test files)
 */
export function getSyncExamHubBySlug(slug: string): ExamHubDetail | undefined {
  const clean = (slug || '').toLowerCase().trim();
  if (!clean) return undefined;

  if (memoryCache.has(clean)) {
    return memoryCache.get(clean);
  }

  const globalHubs = (globalThis as unknown as { __CP_SSR_EXAM_HUBS__?: Record<string, ExamHubDetail> })
    .__CP_SSR_EXAM_HUBS__;
  if (globalHubs && globalHubs[clean]) {
    memoryCache.set(clean, globalHubs[clean]);
    return globalHubs[clean];
  }

  if (typeof document !== 'undefined') {
    const el = document.getElementById('__cp-exam-hub-json');
    if (el && el.textContent) {
      try {
        const parsed = JSON.parse(el.textContent) as ExamHubDetail;
        if (parsed && parsed.slug && parsed.slug.toLowerCase() === clean) {
          memoryCache.set(clean, parsed);
          return parsed;
        }
      } catch {
        // Fall through to async chunk loader
      }
    }
  }

  return undefined;
}

/**
 * Dynamic per-exam chunk loader for client-side SPA transitions (e.g. clicking Related Exam cards).
 */
export async function loadExamHubChunk(slug: string): Promise<ExamHubDetail | undefined> {
  const clean = (slug || '').toLowerCase().trim();
  if (!clean) return undefined;

  const sync = getSyncExamHubBySlug(clean);
  if (sync) return sync;

  const key = `./chunks/${clean}.json`;
  const loader = examChunkModules[key];
  if (!loader) return undefined;

  const mod = await loader();
  const data = (mod && mod.default) || (mod as unknown as ExamHubDetail);
  if (data) {
    memoryCache.set(clean, data);
  }
  return data;
}
