import { query } from '../config/database';
import { generateEmbeddings } from './gemini';
import { createHash } from 'crypto';

interface ContentItem {
  entityType: string;
  entityId: string;
  contentText: string;
  contentTitle: string;
  contentSummary: string;
  urlPath: string;
  metadata: Record<string, any>;
}

/**
 * Embedding Sync Pipeline
 * Fetches all platform content and generates/stores embeddings in pgvector
 */
export class EmbeddingSyncService {
  /**
   * Full sync: re-embed all content across the platform
   */
  async fullSync(): Promise<{ total: number; synced: number; errors: number }> {
    console.log('Starting full embedding sync...');
    let total = 0;
    let synced = 0;
    let errors = 0;

    const entityFetchers: Array<() => Promise<ContentItem[]>> = [
      () => this.fetchColleges(),
      () => this.fetchCoachingInstitutes(),
      () => this.fetchCareers(),
      () => this.fetchJobs(),
      () => this.fetchPapers(),
      () => this.fetchTutors(),
      () => this.fetchAccommodations(),
      () => this.fetchCounselors(),
      () => this.fetchFAQs(),
    ];

    for (const fetcher of entityFetchers) {
      try {
        const items = await fetcher();
        total += items.length;
        if (items.length > 0) {
          const result = await this.syncBatch(items);
          synced += result.synced;
          errors += result.errors;
        }
      } catch (error) {
        console.error('Sync error for entity batch:', error);
        errors++;
      }
    }

    console.log(`Sync complete: ${synced}/${total} synced, ${errors} errors`);
    return { total, synced, errors };
  }

  /**
   * Incremental sync: only re-embed content that has changed
   */
  async incrementalSync(): Promise<{ total: number; synced: number; errors: number }> {
    console.log('Starting incremental embedding sync...');
    // For now, do a full sync. In production, compare content_hash to detect changes.
    return this.fullSync();
  }

  /**
   * Sync a batch of content items - generate embeddings and upsert
   */
  private async syncBatch(items: ContentItem[]): Promise<{ synced: number; errors: number }> {
    let synced = 0;
    let errors = 0;

    // Filter out items whose content hasn't changed (by hash)
    const itemsToSync: ContentItem[] = [];
    for (const item of items) {
      const hash = this.hashContent(item.contentText);
      const existing = await query(
        'SELECT content_hash FROM content_embeddings WHERE entity_type = $1 AND entity_id = $2',
        [item.entityType, item.entityId]
      );
      if (existing.rows.length === 0 || existing.rows[0].content_hash !== hash) {
        itemsToSync.push(item);
      }
    }

    if (itemsToSync.length === 0) {
      console.log(`  ${items[0]?.entityType}: all ${items.length} items up to date`);
      return { synced: 0, errors: 0 };
    }

    console.log(`  ${items[0]?.entityType}: syncing ${itemsToSync.length}/${items.length} items...`);

    // Generate embeddings in batches
    const batchSize = 20;
    for (let i = 0; i < itemsToSync.length; i += batchSize) {
      const batch = itemsToSync.slice(i, i + batchSize);
      try {
        const texts = batch.map(item => item.contentText);
        const embeddings = await generateEmbeddings(texts);

        // Upsert each embedding
        for (let j = 0; j < batch.length; j++) {
          try {
            const item = batch[j];
            const embedding = embeddings[j];
            const hash = this.hashContent(item.contentText);
            const embeddingStr = `[${embedding.join(',')}]`;

            await query(
              `INSERT INTO content_embeddings 
                (entity_type, entity_id, content_text, content_title, content_summary, embedding, metadata, url_path, content_hash, last_synced_at, updated_at)
               VALUES ($1, $2, $3, $4, $5, $6::vector, $7, $8, $9, NOW(), NOW())
               ON CONFLICT (entity_type, entity_id) 
               DO UPDATE SET 
                content_text = EXCLUDED.content_text,
                content_title = EXCLUDED.content_title,
                content_summary = EXCLUDED.content_summary,
                embedding = EXCLUDED.embedding,
                metadata = EXCLUDED.metadata,
                url_path = EXCLUDED.url_path,
                content_hash = EXCLUDED.content_hash,
                last_synced_at = NOW(),
                updated_at = NOW()`,
              [
                item.entityType,
                item.entityId,
                item.contentText,
                item.contentTitle,
                item.contentSummary,
                embeddingStr,
                JSON.stringify(item.metadata),
                item.urlPath,
                hash,
              ]
            );
            synced++;
          } catch (error) {
            console.error(`  Error syncing ${batch[j].entityType}/${batch[j].entityId}:`, error);
            errors++;
          }
        }
      } catch (error) {
        console.error(`  Batch embedding generation error:`, error);
        errors += batch.length;
      }

      // Progress log
      const progress = Math.min(i + batchSize, itemsToSync.length);
      console.log(`  ${items[0]?.entityType}: ${progress}/${itemsToSync.length} processed`);
    }

    // Update sync status
    await query(
      `UPDATE embedding_sync_status SET 
        last_full_sync_at = NOW(), 
        total_embedded = (SELECT COUNT(*) FROM content_embeddings WHERE entity_type = $1),
        updated_at = NOW()
       WHERE entity_type = $1`,
      [items[0]?.entityType]
    );

    return { synced, errors };
  }

  // ============================================================
  // Entity Fetchers - Pull data from platform tables
  // ============================================================

  private async fetchColleges(): Promise<ContentItem[]> {
    try {
      const result = await query(`
        SELECT id, name, slug, type, category, city, state, 
               description, vision, nirf_ranking, placement_avg_package,
               placement_highest_package, established_year, website,
               rating_overall, total_reviews
        FROM colleges_v2 WHERE status = 'active' OR status IS NULL
        LIMIT 5000
      `);

      return result.rows.map((row: any) => ({
        entityType: 'college',
        entityId: String(row.id),
        contentTitle: row.name,
        contentSummary: `${row.name} - ${row.type || ''} ${row.category || ''} college in ${row.city || ''}, ${row.state || ''}. ${row.nirf_ranking ? `NIRF Rank: ${row.nirf_ranking}.` : ''} ${row.placement_avg_package ? `Avg package: ₹${row.placement_avg_package} LPA.` : ''}`,
        contentText: [
          row.name,
          `Type: ${row.type || 'N/A'}`,
          `Category: ${row.category || 'N/A'}`,
          `Location: ${row.city || ''}, ${row.state || ''}`,
          row.description || '',
          row.vision || '',
          row.nirf_ranking ? `NIRF Ranking: ${row.nirf_ranking}` : '',
          row.placement_avg_package ? `Average Placement Package: ₹${row.placement_avg_package} LPA` : '',
          row.placement_highest_package ? `Highest Package: ₹${row.placement_highest_package} LPA` : '',
          row.established_year ? `Established: ${row.established_year}` : '',
        ].filter(Boolean).join('. '),
        urlPath: `/colleges/${row.slug || row.id}`,
        metadata: {
          type: row.type,
          category: row.category,
          city: row.city,
          state: row.state,
          nirf_ranking: row.nirf_ranking,
          rating: row.rating_overall,
          placement_avg: row.placement_avg_package,
        },
      }));
    } catch (error) {
      console.warn('Colleges table not found or empty, skipping');
      return [];
    }
  }

  private async fetchCoachingInstitutes(): Promise<ContentItem[]> {
    try {
      const result = await query(`
        SELECT id, name, slug, type, category, city, state,
               description, highlights, fee_range_min, fee_range_max,
               rating_overall, total_students, selection_rate, established_year
        FROM coaching_institutes WHERE status = 'active' OR status IS NULL
        LIMIT 5000
      `);

      return result.rows.map((row: any) => ({
        entityType: 'coaching',
        entityId: String(row.id),
        contentTitle: row.name,
        contentSummary: `${row.name} - ${row.type || ''} coaching in ${row.city || ''}, ${row.state || ''}. ${row.selection_rate ? `Selection rate: ${row.selection_rate}%.` : ''} ${row.fee_range_min ? `Fees: ₹${row.fee_range_min}-${row.fee_range_max}.` : ''}`,
        contentText: [
          row.name,
          `Exam Type: ${row.type || 'N/A'}`,
          `Category: ${row.category || 'N/A'}`,
          `Location: ${row.city || ''}, ${row.state || ''}`,
          row.description || '',
          row.highlights || '',
          row.fee_range_min ? `Fee Range: ₹${row.fee_range_min} - ₹${row.fee_range_max}` : '',
          row.selection_rate ? `Selection Rate: ${row.selection_rate}%` : '',
          row.total_students ? `Total Students: ${row.total_students}` : '',
          row.established_year ? `Established: ${row.established_year}` : '',
        ].filter(Boolean).join('. '),
        urlPath: `/coaching/${row.slug || row.id}`,
        metadata: {
          type: row.type,
          category: row.category,
          city: row.city,
          state: row.state,
          rating: row.rating_overall,
          fee_min: row.fee_range_min,
          fee_max: row.fee_range_max,
          selection_rate: row.selection_rate,
        },
      }));
    } catch (error) {
      console.warn('Coaching institutes table not found or empty, skipping');
      return [];
    }
  }

  private async fetchCareers(): Promise<ContentItem[]> {
    try {
      const result = await query(`
        SELECT id, title, slug, description, skills, education,
               salary_min, salary_max, growth_prospects, category
        FROM careers WHERE status = 'active' OR status IS NULL
        LIMIT 1000
      `);

      return result.rows.map((row: any) => {
        const skills = typeof row.skills === 'string' ? JSON.parse(row.skills || '[]') : (row.skills || []);
        const education = typeof row.education === 'string' ? JSON.parse(row.education || '[]') : (row.education || []);

        return {
          entityType: 'career',
          entityId: String(row.id),
          contentTitle: row.title,
          contentSummary: `${row.title} career path. ${row.salary_min ? `Salary: ₹${row.salary_min}-${row.salary_max} LPA.` : ''} ${row.growth_prospects || ''}`,
          contentText: [
            `Career: ${row.title}`,
            row.description || '',
            skills.length > 0 ? `Required Skills: ${skills.join(', ')}` : '',
            education.length > 0 ? `Education Required: ${education.join(', ')}` : '',
            row.salary_min ? `Salary Range: ₹${row.salary_min} - ₹${row.salary_max} LPA` : '',
            row.growth_prospects || '',
          ].filter(Boolean).join('. '),
          urlPath: `/careers/${row.slug || row.id}`,
          metadata: {
            category: row.category,
            salary_min: row.salary_min,
            salary_max: row.salary_max,
          },
        };
      });
    } catch (error) {
      console.warn('Careers table not found or empty, skipping');
      return [];
    }
  }

  private async fetchJobs(): Promise<ContentItem[]> {
    try {
      const result = await query(`
        SELECT id, title, company, type, category, description,
               requirements, skills, salary_min, salary_max,
               city, state, experience_level
        FROM jobs WHERE status = 'active' OR status IS NULL
        LIMIT 5000
      `);

      return result.rows.map((row: any) => {
        const skills = typeof row.skills === 'string' ? JSON.parse(row.skills || '[]') : (row.skills || []);
        const requirements = typeof row.requirements === 'string' ? JSON.parse(row.requirements || '[]') : (row.requirements || []);

        return {
          entityType: 'job',
          entityId: String(row.id),
          contentTitle: `${row.title} at ${row.company}`,
          contentSummary: `${row.title} - ${row.type || ''} at ${row.company}. ${row.city || ''}, ${row.state || ''}. ${row.salary_min ? `₹${row.salary_min}-${row.salary_max} LPA.` : ''}`,
          contentText: [
            `${row.title} at ${row.company}`,
            `Type: ${row.type || 'N/A'}`,
            `Location: ${row.city || ''}, ${row.state || ''}`,
            row.description || '',
            skills.length > 0 ? `Required Skills: ${skills.join(', ')}` : '',
            requirements.length > 0 ? `Requirements: ${requirements.join(', ')}` : '',
            row.salary_min ? `Salary: ₹${row.salary_min} - ₹${row.salary_max} LPA` : '',
            row.experience_level ? `Experience: ${row.experience_level}` : '',
          ].filter(Boolean).join('. '),
          urlPath: `/jobs/${row.id}`,
          metadata: {
            type: row.type,
            category: row.category,
            company: row.company,
            city: row.city,
            state: row.state,
            salary_min: row.salary_min,
            experience_level: row.experience_level,
          },
        };
      });
    } catch (error) {
      console.warn('Jobs table not found or empty, skipping');
      return [];
    }
  }

  private async fetchPapers(): Promise<ContentItem[]> {
    try {
      const result = await query(`
        SELECT p.id, p.title, p.year, p.description,
               s.name as subject_name, b.name as board_name, e.name as exam_name
        FROM papers p
        LEFT JOIN subjects s ON COALESCE(p."subjectId", p.subject_id) = s.id
        LEFT JOIN boards b ON COALESCE(p."boardId", p.board_id) = b.id
        LEFT JOIN exam_types e ON COALESCE(p."examTypeId", p.exam_type_id) = e.id
        WHERE p."isActive" = true
        LIMIT 5000
      `);

      return result.rows.map((row: any) => ({
        entityType: 'paper',
        entityId: String(row.id),
        contentTitle: row.title,
        contentSummary: `${row.title} - ${row.exam_name || row.board_name || ''} ${row.subject_name || ''} ${row.year || ''}`,
        contentText: [
          row.title,
          row.exam_name ? `Exam: ${row.exam_name}` : '',
          row.board_name ? `Board: ${row.board_name}` : '',
          row.subject_name ? `Subject: ${row.subject_name}` : '',
          row.year ? `Year: ${row.year}` : '',
          row.description || '',
        ].filter(Boolean).join('. '),
        urlPath: `/papers/${row.id}`,
        metadata: {
          exam: row.exam_name,
          board: row.board_name,
          subject: row.subject_name,
          year: row.year,
        },
      }));
    } catch (error) {
      console.warn('Papers table not found or empty, skipping');
      return [];
    }
  }

  private async fetchTutors(): Promise<ContentItem[]> {
    try {
      const result = await query(`
        SELECT ht.id, ht.subjects, ht.classes, ht.boards, ht.bio,
               ht.hourly_rate, ht.monthly_rate, ht.city, ht.state,
               ht.rating, ht.total_reviews, ht.experience_years,
               u.first_name, u.last_name
        FROM home_tutors ht
        LEFT JOIN users u ON ht.user_id = u.id
        WHERE ht.verification_status = 'verified' OR ht.verification_status IS NULL
        LIMIT 5000
      `);

      return result.rows.map((row: any) => {
        const subjects = typeof row.subjects === 'string' ? JSON.parse(row.subjects || '[]') : (row.subjects || []);
        const classes = typeof row.classes === 'string' ? JSON.parse(row.classes || '[]') : (row.classes || []);
        const name = [row.first_name, row.last_name].filter(Boolean).join(' ') || 'Home Tutor';

        return {
          entityType: 'tutor',
          entityId: String(row.id),
          contentTitle: `${name} - Home Tutor`,
          contentSummary: `${name} teaches ${subjects.join(', ')} in ${row.city || ''}, ${row.state || ''}. ${row.rating ? `Rating: ${row.rating}/5.` : ''} ${row.hourly_rate ? `₹${row.hourly_rate}/hr.` : ''}`,
          contentText: [
            `${name} - Home Tutor`,
            subjects.length > 0 ? `Subjects: ${subjects.join(', ')}` : '',
            classes.length > 0 ? `Classes: ${classes.join(', ')}` : '',
            `Location: ${row.city || ''}, ${row.state || ''}`,
            row.bio || '',
            row.hourly_rate ? `Rate: ₹${row.hourly_rate}/hour` : '',
            row.monthly_rate ? `Monthly: ₹${row.monthly_rate}/month` : '',
            row.experience_years ? `Experience: ${row.experience_years} years` : '',
            row.rating ? `Rating: ${row.rating}/5 (${row.total_reviews || 0} reviews)` : '',
          ].filter(Boolean).join('. '),
          urlPath: `/tutors/${row.id}`,
          metadata: {
            city: row.city,
            state: row.state,
            subjects,
            rating: row.rating,
            hourly_rate: row.hourly_rate,
          },
        };
      });
    } catch (error) {
      console.warn('Home tutors table not found or empty, skipping');
      return [];
    }
  }

  private async fetchAccommodations(): Promise<ContentItem[]> {
    try {
      const result = await query(`
        SELECT p.id, p.property_name, p.type, p.gender_preference,
               p.city, p.state, p.monthly_rent_min, p.monthly_rent_max,
               p.food_included, p.rating, p.total_reviews, p.description
        FROM properties p
        WHERE p.status = 'active' OR p.status IS NULL
        LIMIT 5000
      `);

      return result.rows.map((row: any) => ({
        entityType: 'accommodation',
        entityId: String(row.id),
        contentTitle: row.property_name,
        contentSummary: `${row.property_name} - ${row.type || 'PG'} in ${row.city || ''}, ${row.state || ''}. ${row.gender_preference || ''} only. ${row.monthly_rent_min ? `₹${row.monthly_rent_min}-${row.monthly_rent_max}/month.` : ''} ${row.food_included ? 'Food included.' : ''}`,
        contentText: [
          row.property_name,
          `Type: ${row.type || 'PG'}`,
          row.gender_preference ? `For: ${row.gender_preference}` : '',
          `Location: ${row.city || ''}, ${row.state || ''}`,
          row.description || '',
          row.monthly_rent_min ? `Rent: ₹${row.monthly_rent_min} - ₹${row.monthly_rent_max}/month` : '',
          row.food_included ? 'Food included' : 'Food not included',
          row.rating ? `Rating: ${row.rating}/5 (${row.total_reviews || 0} reviews)` : '',
        ].filter(Boolean).join('. '),
        urlPath: `/accommodation/${row.id}`,
        metadata: {
          type: row.type,
          city: row.city,
          state: row.state,
          gender: row.gender_preference,
          rent_min: row.monthly_rent_min,
          rent_max: row.monthly_rent_max,
          food_included: row.food_included,
          rating: row.rating,
        },
      }));
    } catch (error) {
      console.warn('Properties table not found or empty, skipping');
      return [];
    }
  }

  private async fetchCounselors(): Promise<ContentItem[]> {
    try {
      const result = await query(`
        SELECT cp.id, cp.user_id, cp.specializations, cp.bio,
               cp.experience_years, cp.hourly_rate, cp.rating,
               cp.total_sessions, cp.city, cp.state,
               u.first_name, u.last_name
        FROM counselor_profiles cp
        LEFT JOIN users u ON cp.user_id = u.id
        WHERE cp.status = 'active' OR cp.status IS NULL
        LIMIT 1000
      `);

      return result.rows.map((row: any) => {
        const specs = typeof row.specializations === 'string' ? JSON.parse(row.specializations || '[]') : (row.specializations || []);
        const name = [row.first_name, row.last_name].filter(Boolean).join(' ') || 'Career Counselor';

        return {
          entityType: 'counselor',
          entityId: String(row.id),
          contentTitle: `${name} - Career Counselor`,
          contentSummary: `${name} - Career counselor specializing in ${specs.join(', ')}. ${row.city || ''}, ${row.state || ''}. ${row.rating ? `Rating: ${row.rating}/5.` : ''} ${row.hourly_rate ? `₹${row.hourly_rate}/session.` : ''}`,
          contentText: [
            `${name} - Career Counselor`,
            specs.length > 0 ? `Specializations: ${specs.join(', ')}` : '',
            `Location: ${row.city || ''}, ${row.state || ''}`,
            row.bio || '',
            row.experience_years ? `Experience: ${row.experience_years} years` : '',
            row.hourly_rate ? `Rate: ₹${row.hourly_rate}/session` : '',
            row.rating ? `Rating: ${row.rating}/5 (${row.total_sessions || 0} sessions)` : '',
          ].filter(Boolean).join('. '),
          urlPath: `/counselors/${row.id}`,
          metadata: {
            city: row.city,
            state: row.state,
            specializations: specs,
            rating: row.rating,
            hourly_rate: row.hourly_rate,
          },
        };
      });
    } catch (error) {
      console.warn('Counselor profiles table not found or empty, skipping');
      return [];
    }
  }

  private async fetchFAQs(): Promise<ContentItem[]> {
    try {
      const result = await query(`
        SELECT id, question, answer, category, tags
        FROM faqs WHERE status = 'active' OR status IS NULL
        LIMIT 1000
      `);

      return result.rows.map((row: any) => ({
        entityType: 'faq',
        entityId: String(row.id),
        contentTitle: row.question,
        contentSummary: row.answer?.substring(0, 200) || '',
        contentText: `Q: ${row.question}\nA: ${row.answer || ''}`,
        urlPath: '/help',
        metadata: {
          category: row.category,
          tags: row.tags,
        },
      }));
    } catch (error) {
      console.warn('FAQs table not found or empty, skipping');
      return [];
    }
  }

  /**
   * Get sync status for all entity types
   */
  async getSyncStatus(): Promise<any[]> {
    try {
      const result = await query('SELECT * FROM embedding_sync_status ORDER BY entity_type');
      return result.rows;
    } catch {
      return [];
    }
  }

  private hashContent(text: string): string {
    return createHash('sha256').update(text).digest('hex');
  }
}

// ─── Auto-Sync Queue ──────────────────────────────────────────────────────────
// A lightweight in-memory queue for incremental embedding updates.
// Services fire POST /api/v1/ai/internal/queue-sync after write operations.
// The queue drains automatically every 60 seconds (production only).

const MAX_QUEUE_SIZE = 500;
const QUEUE_BATCH_SIZE = 10;
const QUEUE_INTERVAL_MS = 60 * 1000; // 60 seconds

export class EmbeddingSyncQueue {
  private readonly queue = new Set<string>();
  private readonly syncService = new EmbeddingSyncService();
  private intervalId: ReturnType<typeof setInterval> | null = null;

  /**
   * Add an entity to the sync queue. Oldest entries are dropped if queue is full.
   */
  add(entityType: string, entityId: string): void {
    const key = `${entityType}:${entityId}`;
    if (this.queue.has(key)) return; // already queued

    // Evict oldest if at capacity
    if (this.queue.size >= MAX_QUEUE_SIZE) {
      const oldest = this.queue.values().next().value;
      if (oldest) this.queue.delete(oldest);
    }

    this.queue.add(key);
  }

  /**
   * Start the background drain loop (call once from index.ts, production only).
   */
  start(): void {
    if (this.intervalId) return; // already running

    this.intervalId = setInterval(async () => {
      if (this.queue.size === 0) return;

      const batch = Array.from(this.queue).slice(0, QUEUE_BATCH_SIZE);
      batch.forEach((key) => this.queue.delete(key));

      console.log(`[EmbedQueue] Processing ${batch.length} queued entity/entities...`);

      for (const key of batch) {
        const colonIdx = key.indexOf(':');
        const entityType = key.slice(0, colonIdx);
        const entityId = key.slice(colonIdx + 1);

        try {
          // Use the full sync for the entity type — incremental compares hashes
          // so unchanged content costs only one DB read (no Gemini call).
          await this.syncService.incrementalSync();
          console.log(`[EmbedQueue] Synced ${entityType}:${entityId}`);
        } catch (err) {
          console.error(`[EmbedQueue] Failed to sync ${entityType}:${entityId}:`, err);
        }
      }
    }, QUEUE_INTERVAL_MS);

    console.log('[EmbedQueue] Auto-sync queue started (60-second interval)');
  }

  /**
   * Stop the drain loop (for clean shutdown).
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  get size(): number {
    return this.queue.size;
  }
}

// Singleton — imported by controller and index.ts
export const embeddingSyncQueue = new EmbeddingSyncQueue();

