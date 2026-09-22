import { Request, Response } from 'express';
import { Op, QueryTypes } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import { sequelize } from '../config/database';
import { Stream, NoteSubject, Note } from '../models';
import { storageService } from '../services/storage.service';
import { logger } from '../utils/logger';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function generateThumbnail(filePath: string, noteId: string): Promise<string | null> {
  try {
    // pdf2pic is optional — if not installed, thumbnail is skipped gracefully
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { fromPath } = require('pdf2pic');
    const converter = fromPath(filePath, {
      density: 100,
      format: 'png',
      width: 400,
      height: 565,
      saveFilename: noteId,
      savePath: '/tmp',
    });
    const result = await converter(1, { responseType: 'buffer' });
    if (!result?.buffer) return null;

    const thumbPath = `thumbnails/${noteId}.png`;
    const publicUrl = await storageService.uploadThumbnail(result.buffer as Buffer, thumbPath);
    return publicUrl;
  } catch (err) {
    logger.warn(`[admin] Thumbnail generation skipped for note ${noteId}:`, (err as Error).message);
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// STREAMS
// ═══════════════════════════════════════════════════════════════════════════════

// GET /admin/streams
export async function listAllStreams(req: Request, res: Response): Promise<void> {
  try {
    const rows = await sequelize.query<{
      id: string; name: string; slug: string; icon: string | null;
      description: string | null; order: number; is_active: boolean;
      subject_count: string; notes_count: string;
    }>(
      `SELECT s.id, s.name, s.slug, s.icon, s.description, s."order", s.is_active,
              COUNT(DISTINCT ns.id)::text AS subject_count,
              COUNT(DISTINCT n.id)::text  AS notes_count
       FROM   streams s
       LEFT JOIN note_subjects ns ON ns.stream_id = s.id
       LEFT JOIN notes n ON n.subject_id = ns.id
       GROUP  BY s.id
       ORDER  BY s."order" ASC, s.name ASC`,
      { type: QueryTypes.SELECT }
    );
    res.json({
      success: true,
      data: rows.map((r) => ({
        id: r.id, name: r.name, slug: r.slug, icon: r.icon,
        description: r.description, order: r.order, isActive: r.is_active,
        subjectCount: parseInt(r.subject_count, 10),
        notesCount: parseInt(r.notes_count, 10),
      })),
    });
  } catch (err) {
    logger.error('[admin] listAllStreams:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch streams' });
  }
}

// POST /admin/streams
export async function createStream(req: Request, res: Response): Promise<void> {
  try {
    const { name, slug, icon, description, order = 0, isActive = true } = req.body;
    if (!name?.trim()) { res.status(400).json({ success: false, message: 'name is required' }); return; }
    const finalSlug = (slug?.trim() || slugify(name));
    const stream = await Stream.create({ name: name.trim(), slug: finalSlug, icon, description, order, isActive });
    res.status(201).json({ success: true, data: stream });
  } catch (err: any) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      res.status(409).json({ success: false, message: 'A stream with this slug already exists' });
    } else {
      logger.error('[admin] createStream:', err);
      res.status(500).json({ success: false, message: 'Failed to create stream' });
    }
  }
}

// PUT /admin/streams/:id
export async function updateStream(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const stream = await Stream.findByPk(id);
    if (!stream) { res.status(404).json({ success: false, message: 'Stream not found' }); return; }
    const { name, slug, icon, description, order, isActive } = req.body;
    await stream.update({
      name:        name        !== undefined ? name.trim()   : stream.name,
      slug:        slug        !== undefined ? slug.trim()   : stream.slug,
      icon:        icon        !== undefined ? icon          : stream.icon,
      description: description !== undefined ? description   : stream.description,
      order:       order       !== undefined ? order         : stream.order,
      isActive:    isActive    !== undefined ? isActive      : stream.isActive,
    });
    res.json({ success: true, data: stream });
  } catch (err) {
    logger.error('[admin] updateStream:', err);
    res.status(500).json({ success: false, message: 'Failed to update stream' });
  }
}

// DELETE /admin/streams/:id  (soft delete — sets is_active=false)
export async function deleteStream(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const stream = await Stream.findByPk(id);
    if (!stream) { res.status(404).json({ success: false, message: 'Stream not found' }); return; }
    await stream.update({ isActive: false });
    res.json({ success: true, message: 'Stream deactivated' });
  } catch (err) {
    logger.error('[admin] deleteStream:', err);
    res.status(500).json({ success: false, message: 'Failed to deactivate stream' });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SUBJECTS
// ═══════════════════════════════════════════════════════════════════════════════

// GET /admin/subjects?streamId=
export async function listAllSubjects(req: Request, res: Response): Promise<void> {
  try {
    const { streamId } = req.query as Record<string, string>;
    const where = streamId ? { streamId } : {};
    const rows = await sequelize.query<{
      id: string; name: string; slug: string; stream_id: string;
      stream_name: string; notes_count: string;
    }>(
      `SELECT ns.id, ns.name, ns.slug, ns.stream_id,
              s.name AS stream_name,
              COUNT(n.id)::text AS notes_count
       FROM   note_subjects ns
       JOIN   streams s ON s.id = ns.stream_id
       LEFT JOIN notes n ON n.subject_id = ns.id
       ${streamId ? 'WHERE ns.stream_id = :streamId' : ''}
       GROUP  BY ns.id, s.name
       ORDER  BY s.name ASC, ns.name ASC`,
      { replacements: streamId ? { streamId } : {}, type: QueryTypes.SELECT }
    );
    res.json({
      success: true,
      data: rows.map((r) => ({
        id: r.id, name: r.name, slug: r.slug, streamId: r.stream_id,
        streamName: r.stream_name, notesCount: parseInt(r.notes_count, 10),
      })),
    });
  } catch (err) {
    logger.error('[admin] listAllSubjects:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch subjects' });
  }
}

// POST /admin/subjects
export async function createSubject(req: Request, res: Response): Promise<void> {
  try {
    const { name, slug, streamId } = req.body;
    if (!name?.trim()) { res.status(400).json({ success: false, message: 'name is required' }); return; }
    if (!streamId)     { res.status(400).json({ success: false, message: 'streamId is required' }); return; }
    const stream = await Stream.findByPk(streamId);
    if (!stream) { res.status(404).json({ success: false, message: 'Stream not found' }); return; }
    const finalSlug = slug?.trim() || slugify(name);
    const subject = await NoteSubject.create({ name: name.trim(), slug: finalSlug, streamId });
    res.status(201).json({ success: true, data: subject });
  } catch (err: any) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      res.status(409).json({ success: false, message: 'A subject with this slug already exists in this stream' });
    } else {
      logger.error('[admin] createSubject:', err);
      res.status(500).json({ success: false, message: 'Failed to create subject' });
    }
  }
}

// PUT /admin/subjects/:id
export async function updateSubject(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const subject = await NoteSubject.findByPk(id);
    if (!subject) { res.status(404).json({ success: false, message: 'Subject not found' }); return; }
    const { name, slug } = req.body;
    await subject.update({
      name: name !== undefined ? name.trim() : subject.name,
      slug: slug !== undefined ? slug.trim() : subject.slug,
    });
    res.json({ success: true, data: subject });
  } catch (err) {
    logger.error('[admin] updateSubject:', err);
    res.status(500).json({ success: false, message: 'Failed to update subject' });
  }
}

// DELETE /admin/subjects/:id
export async function deleteSubject(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const subject = await NoteSubject.findByPk(id);
    if (!subject) { res.status(404).json({ success: false, message: 'Subject not found' }); return; }
    // Guard: block deletion if notes exist under this subject
    const noteCount = await Note.count({ where: { subjectId: id } });
    if (noteCount > 0) {
      res.status(409).json({
        success: false,
        message: `Cannot delete subject — it has ${noteCount} note(s). Delete or reassign them first.`,
      });
      return;
    }
    await subject.destroy();
    res.json({ success: true, message: 'Subject deleted' });
  } catch (err) {
    logger.error('[admin] deleteSubject:', err);
    res.status(500).json({ success: false, message: 'Failed to delete subject' });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// NOTES (ADMIN)
// ═══════════════════════════════════════════════════════════════════════════════

// GET /admin/notes?streamId=&subjectId=&status=&page=&limit=
export async function listAllNotes(req: Request, res: Response): Promise<void> {
  try {
    const { streamId, subjectId, status, page = '1', limit = '20' } = req.query as Record<string, string>;
    const pageNum  = Math.max(1, parseInt(page, 10)  || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const offset   = (pageNum - 1) * limitNum;

    const conditions: string[] = [];
    const replacements: Record<string, unknown> = { limit: limitNum, offset };
    if (streamId)  { conditions.push('ns.stream_id = :streamId');  replacements['streamId']  = streamId; }
    if (subjectId) { conditions.push('n.subject_id = :subjectId'); replacements['subjectId'] = subjectId; }
    if (status)    { conditions.push('n.status = :status');         replacements['status']    = status; }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [{ total }] = await sequelize.query<{ total: string }>(
      `SELECT COUNT(n.id)::text AS total FROM notes n JOIN note_subjects ns ON ns.id = n.subject_id ${where}`,
      { replacements, type: QueryTypes.SELECT }
    );

    const rows = await sequelize.query<any>(
      `SELECT n.id, n.title, n.description, n.thumbnail_url, n.pages,
              n.semester_or_year, n.language, n.status, n.view_count, n.download_count,
              n.created_at,
              ns.id AS subject_id, ns.name AS subject_name, ns.slug AS subject_slug,
              s.id AS stream_id, s.name AS stream_name, s.slug AS stream_slug
       FROM   notes n
       JOIN   note_subjects ns ON ns.id = n.subject_id
       JOIN   streams s ON s.id = ns.stream_id
       ${where}
       ORDER  BY n.created_at DESC
       LIMIT  :limit OFFSET :offset`,
      { replacements, type: QueryTypes.SELECT }
    );

    const totalCount = parseInt(total, 10);
    res.json({
      success: true,
      data: {
        notes: rows.map((r) => ({
          id: r.id, title: r.title, description: r.description,
          thumbnailUrl: r.thumbnail_url, pages: r.pages,
          semesterOrYear: r.semester_or_year, language: r.language,
          status: r.status, viewCount: r.view_count, downloadCount: r.download_count,
          createdAt: r.created_at,
          subject: { id: r.subject_id, name: r.subject_name, slug: r.subject_slug },
          stream:  { id: r.stream_id,  name: r.stream_name,  slug: r.stream_slug },
        })),
        pagination: {
          page: pageNum, limit: limitNum, total: totalCount,
          totalPages: Math.ceil(totalCount / limitNum),
        },
      },
    });
  } catch (err) {
    logger.error('[admin] listAllNotes:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch notes' });
  }
}

// ─── Presigned Direct-Upload ──────────────────────────────────────────────────
//
// FLOW (browser never proxies large files through backend):
//   1. POST /admin/notes/upload-url  → backend returns { uploadUrl, key, noteId }
//   2. Browser PUTs PDF directly to uploadUrl (Cloudflare R2 presigned URL)
//   3. POST /admin/notes/commit      → backend creates DB record using key
//
// This eliminates the OOM crash on Render caused by buffering large PDFs in RAM.

// Step 1 — POST /admin/notes/upload-url
export async function requestUploadUrl(req: Request, res: Response): Promise<void> {
  try {
    const { filename, size } = req.body as { filename?: string; size?: number };

    if (!filename) {
      res.status(400).json({ success: false, message: 'filename is required' });
      return;
    }
    if (!size || size <= 0) {
      res.status(400).json({ success: false, message: 'size must be a positive number' });
      return;
    }
    const MAX_BYTES = 200 * 1024 * 1024;
    if (size > MAX_BYTES) {
      res.status(413).json({ success: false, message: 'File exceeds 200 MB limit' });
      return;
    }

    const noteId     = uuidv4();
    const key        = `notes/${noteId}.pdf`;
    // Presigned URL is valid for 15 minutes — enough for even a slow upload
    const uploadUrl  = await storageService.getPresignedUploadUrl(key, 'application/pdf', 900);

    res.json({ success: true, data: { uploadUrl, key, noteId } });
  } catch (err) {
    logger.error('[admin] requestUploadUrl:', err);
    res.status(500).json({ success: false, message: 'Failed to generate upload URL' });
  }
}

// Step 3 — POST /admin/notes/commit
export async function commitNote(req: Request, res: Response): Promise<void> {
  try {
    const {
      noteId,
      key,
      title,
      subjectId,
      description,
      semesterOrYear,
      language = 'English',
      status = 'draft',
    } = req.body as {
      noteId: string;
      key: string;
      title: string;
      subjectId: string;
      description?: string;
      semesterOrYear?: string;
      language?: string;
      status?: string;
    };

    if (!noteId || !key)     { res.status(400).json({ success: false, message: 'noteId and key are required' }); return; }
    if (!title?.trim())      { res.status(400).json({ success: false, message: 'title is required' }); return; }
    if (!subjectId)          { res.status(400).json({ success: false, message: 'subjectId is required' }); return; }

    const subject = await NoteSubject.findByPk(subjectId);
    if (!subject) { res.status(404).json({ success: false, message: 'Subject not found' }); return; }

    // Note: thumbnail is skipped for direct uploads — can be generated async later
    const note = await Note.create({
      id:             noteId,
      subjectId,
      title:          title.trim(),
      description:    description    || undefined,
      pdfUrl:         key,
      semesterOrYear: semesterOrYear || undefined,
      language,
      status:         status as any,
    });

    res.status(201).json({
      success: true,
      data: { id: note.id, title: note.title, status: note.status, thumbnailUrl: null },
    });
  } catch (err) {
    logger.error('[admin] commitNote:', err);
    res.status(500).json({ success: false, message: 'Failed to save note' });
  }
}

// POST /admin/notes  (multipart/form-data — file handled by multer middleware)
export async function createNote(req: Request, res: Response): Promise<void> {
  const file = (req as any).file as Express.Multer.File | undefined;
  const tempPath = file?.path; // disk path set by multer diskStorage

  // Helper: remove temp file silently after we're done
  const cleanup = () => {
    if (tempPath) fs.unlink(tempPath, (e) => {
      if (e) logger.warn(`[admin] Failed to delete temp file ${tempPath}:`, e.message);
    });
  };

  try {
    if (!file || !tempPath) {
      res.status(400).json({ success: false, message: 'PDF file is required' });
      return;
    }

    // Validate PDF magic bytes (read only first 4 bytes — no RAM spike)
    const fd = fs.openSync(tempPath, 'r');
    const magic = Buffer.alloc(4);
    fs.readSync(fd, magic, 0, 4, 0);
    fs.closeSync(fd);
    const isPdf = file.mimetype === 'application/pdf' && magic.toString('ascii') === '%PDF';
    if (!isPdf) {
      cleanup();
      res.status(400).json({ success: false, message: 'Uploaded file must be a PDF' });
      return;
    }

    const { title, subjectId, description, semesterOrYear, language = 'English', status = 'draft' } = req.body;
    if (!title?.trim()) { cleanup(); res.status(400).json({ success: false, message: 'title is required' }); return; }
    if (!subjectId)     { cleanup(); res.status(400).json({ success: false, message: 'subjectId is required' }); return; }

    const subject = await NoteSubject.findByPk(subjectId);
    if (!subject) { cleanup(); res.status(404).json({ success: false, message: 'Subject not found' }); return; }

    const noteId   = uuidv4();
    const pdfPath  = `notes/${noteId}.pdf`;

    // 1. Stream PDF from disk to R2 (no RAM spike)
    const fileStream = fs.createReadStream(tempPath);
    await storageService.uploadStream(fileStream, file.size, 'application/pdf', pdfPath);

    // 2. Generate thumbnail (best-effort — nullable, uses file path not buffer)
    const thumbnailUrl = await generateThumbnail(tempPath, noteId);

    // 3. Persist note record
    const note = await Note.create({
      id: noteId,
      subjectId,
      title:         title.trim(),
      description:   description  || undefined,
      thumbnailUrl:  thumbnailUrl || undefined,
      pdfUrl:        pdfPath,
      semesterOrYear: semesterOrYear || undefined,
      language,
      status,
    });

    cleanup(); // remove temp file
    res.status(201).json({ success: true, data: { id: note.id, title: note.title, status: note.status, thumbnailUrl: note.thumbnailUrl } });
  } catch (err) {
    cleanup();
    logger.error('[admin] createNote:', err);
    res.status(500).json({ success: false, message: 'Failed to create note' });
  }
}

// PUT /admin/notes/:id  (metadata only — PDF replacement not supported here)
export async function updateNote(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const note = await Note.findByPk(id);
    if (!note) { res.status(404).json({ success: false, message: 'Note not found' }); return; }
    const { title, description, subjectId, semesterOrYear, language, status } = req.body;
    await note.update({
      title:          title          !== undefined ? title.trim()   : note.title,
      description:    description    !== undefined ? description     : note.description,
      subjectId:      subjectId      !== undefined ? subjectId       : note.subjectId,
      semesterOrYear: semesterOrYear !== undefined ? semesterOrYear  : note.semesterOrYear,
      language:       language       !== undefined ? language        : note.language,
      status:         status         !== undefined ? status          : note.status,
    });
    res.json({ success: true, data: note });
  } catch (err) {
    logger.error('[admin] updateNote:', err);
    res.status(500).json({ success: false, message: 'Failed to update note' });
  }
}

// PATCH /admin/notes/:id/status
export async function toggleNoteStatus(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const VALID = ['draft', 'published', 'archived'];
    if (!VALID.includes(status)) {
      res.status(400).json({ success: false, message: `status must be one of: ${VALID.join(', ')}` });
      return;
    }
    const note = await Note.findByPk(id);
    if (!note) { res.status(404).json({ success: false, message: 'Note not found' }); return; }
    await note.update({ status });
    res.json({ success: true, data: { id: note.id, status: note.status } });
  } catch (err) {
    logger.error('[admin] toggleNoteStatus:', err);
    res.status(500).json({ success: false, message: 'Failed to update note status' });
  }
}

// DELETE /admin/notes/:id
export async function deleteNote(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const note = await Note.findByPk(id);
    if (!note) { res.status(404).json({ success: false, message: 'Note not found' }); return; }
    // Remove from storage (best-effort)
    await storageService.deleteFile(note.pdfUrl);
    await note.destroy();
    res.json({ success: true, message: 'Note deleted' });
  } catch (err) {
    logger.error('[admin] deleteNote:', err);
    res.status(500).json({ success: false, message: 'Failed to delete note' });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SETTINGS (app_settings table)
// ═══════════════════════════════════════════════════════════════════════════════

// GET /admin/settings
export async function getSettings(_req: Request, res: Response): Promise<void> {
  try {
    const [row] = await sequelize.query<{ value: string }>(
      `SELECT value FROM app_settings WHERE key = 'notes_download_price_paise' LIMIT 1`,
      { type: QueryTypes.SELECT }
    );
    const priceInPaise = row ? parseInt(row.value, 10) : 4900; // default ₹49
    res.json({ success: true, data: { notes_download_price_paise: priceInPaise } });
  } catch (err) {
    logger.error('[admin] getSettings:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch settings' });
  }
}

// PUT /admin/settings
export async function updateSettings(req: Request, res: Response): Promise<void> {
  try {
    const { notes_download_price_paise } = req.body;
    const paise = parseInt(String(notes_download_price_paise), 10);
    if (isNaN(paise) || paise < 0) {
      res.status(400).json({ success: false, message: 'notes_download_price_paise must be a non-negative integer' });
      return;
    }
    await sequelize.query(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES ('notes_download_price_paise', :value, NOW())
       ON CONFLICT (key) DO UPDATE SET value = :value, updated_at = NOW()`,
      { replacements: { value: String(paise) }, type: QueryTypes.INSERT }
    );
    res.json({ success: true, data: { notes_download_price_paise: paise } });
  } catch (err) {
    logger.error('[admin] updateSettings:', err);
    res.status(500).json({ success: false, message: 'Failed to update settings' });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANALYTICS
// ═══════════════════════════════════════════════════════════════════════════════

// GET /admin/analytics
export async function getAnalytics(_req: Request, res: Response): Promise<void> {
  try {
    const [[totals], streamRows, topNotes, [priceSetting]] = await Promise.all([
      // Overall totals
      sequelize.query<{ total_notes: string; total_views: string; total_downloads: string }>(
        `SELECT COUNT(*)::text AS total_notes,
                COALESCE(SUM(view_count),0)::text     AS total_views,
                COALESCE(SUM(download_count),0)::text AS total_downloads
         FROM notes WHERE status = 'published'`,
        { type: QueryTypes.SELECT }
      ),
      // Per-stream breakdown
      sequelize.query<any>(
        `SELECT s.id, s.name, s.slug,
                COUNT(DISTINCT n.id)::text           AS note_count,
                COALESCE(SUM(n.view_count),0)::text  AS total_views,
                COALESCE(SUM(n.download_count),0)::text AS total_downloads
         FROM   streams s
         LEFT JOIN note_subjects ns ON ns.stream_id = s.id
         LEFT JOIN notes n ON n.subject_id = ns.id AND n.status = 'published'
         GROUP  BY s.id
         ORDER  BY total_views DESC`,
        { type: QueryTypes.SELECT }
      ),
      // Top 20 notes by views
      sequelize.query<any>(
        `SELECT n.id, n.title, n.view_count, n.download_count,
                ns.name AS subject_name, s.name AS stream_name
         FROM   notes n
         JOIN   note_subjects ns ON ns.id = n.subject_id
         JOIN   streams s ON s.id = ns.stream_id
         WHERE  n.status = 'published'
         ORDER  BY n.view_count DESC
         LIMIT  20`,
        { type: QueryTypes.SELECT }
      ),
      // Price setting
      sequelize.query<{ value: string }>(
        `SELECT value FROM app_settings WHERE key = 'notes_download_price_paise' LIMIT 1`,
        { type: QueryTypes.SELECT }
      ),
    ]);

    const priceInPaise = priceSetting ? parseInt(priceSetting.value, 10) : 4900;
    const totalDownloads = parseInt(totals?.total_downloads ?? '0', 10);
    const revenueInPaise = priceInPaise * totalDownloads;

    res.json({
      success: true,
      data: {
        summary: {
          totalNotes:     parseInt(totals?.total_notes    ?? '0', 10),
          totalViews:     parseInt(totals?.total_views    ?? '0', 10),
          totalDownloads,
          priceInPaise,
          revenueInPaise,
        },
        byStream: streamRows.map((r) => ({
          id: r.id, name: r.name, slug: r.slug,
          noteCount:      parseInt(r.note_count,      10),
          totalViews:     parseInt(r.total_views,     10),
          totalDownloads: parseInt(r.total_downloads, 10),
        })),
        topNotes: topNotes.map((r) => ({
          id: r.id, title: r.title, subjectName: r.subject_name, streamName: r.stream_name,
          viewCount: r.view_count, downloadCount: r.download_count,
        })),
      },
    });
  } catch (err) {
    logger.error('[admin] getAnalytics:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
  }
}
