import { Request, Response } from 'express';
import { Op, QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { Stream, NoteSubject, Note, NotePurchase } from '../models';
import { storageService } from '../services/storage.service';
import { viewTracker } from '../services/viewTracker.service';
import { createQrCode } from '../services/payment.service';
import { logger } from '../utils/logger';
import { AuthUser } from '../middleware/auth';

// Helper to read the authenticated user off req (set by auth middleware)
const getUser = (req: Request): AuthUser | undefined =>
  (req as Request & { user?: AuthUser }).user;

// ─── GET /api/notes/streams ───────────────────────────────────────────────────
export async function listStreams(req: Request, res: Response): Promise<void> {
  try {
    // Single query: active streams + subject count + published notes count per stream
    const rows = await sequelize.query<{
      id: string;
      name: string;
      slug: string;
      icon: string | null;
      description: string | null;
      order: number;
      subject_count: string;
      notes_count: string;
    }>(
      `SELECT
         s.id,
         s.name,
         s.slug,
         s.icon,
         s.description,
         s."order",
         COUNT(DISTINCT ns.id)::text       AS subject_count,
         COUNT(DISTINCT n.id)::text        AS notes_count
       FROM   streams s
       LEFT JOIN note_subjects ns ON ns.stream_id = s.id
       LEFT JOIN notes n          ON n.subject_id = ns.id AND n.status = 'published'
       WHERE  s.is_active = true
       GROUP  BY s.id
       ORDER  BY s."order" ASC, s.name ASC`,
      { type: QueryTypes.SELECT }
    );

    const data = rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      icon: r.icon,
      description: r.description,
      order: r.order,
      subjectCount: parseInt(r.subject_count, 10),
      notesCount: parseInt(r.notes_count, 10),
    }));

    res.json({ success: true, data });
  } catch (err) {
    logger.error('[notes] listStreams error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch streams' });
  }
}

// ─── GET /api/notes/streams/:slug/subjects ────────────────────────────────────
export async function listSubjects(req: Request, res: Response): Promise<void> {
  try {
    const { slug } = req.params;

    const stream = await Stream.findOne({ where: { slug, isActive: true } });
    if (!stream) {
      res.status(404).json({ success: false, message: 'Stream not found' });
      return;
    }

    const subjects = await sequelize.query<{
      id: string;
      name: string;
      slug: string;
      notes_count: string;
    }>(
      `SELECT
         ns.id,
         ns.name,
         ns.slug,
         COUNT(n.id)::text AS notes_count
       FROM   note_subjects ns
       LEFT JOIN notes n ON n.subject_id = ns.id AND n.status = 'published'
       WHERE  ns.stream_id = :streamId
       GROUP  BY ns.id
       ORDER  BY ns.name ASC`,
      { replacements: { streamId: stream.id }, type: QueryTypes.SELECT }
    );

    res.json({
      success: true,
      data: {
        stream: {
          id: stream.id,
          name: stream.name,
          slug: stream.slug,
          icon: stream.icon,
          description: stream.description,
        },
        subjects: subjects.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          notesCount: parseInt(s.notes_count, 10),
        })),
      },
    });
  } catch (err) {
    logger.error('[notes] listSubjects error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch subjects' });
  }
}

// ─── GET /api/notes/streams/:slug ────────────────────────────────────────────
//     ?subject=  (UUID or slug)
//     &semester= (string, partial match)
//     &search=   (title or description)
//     &sort=     newest | most_viewed | a_z   (default: newest)
//     &page=     (default 1)
//     &limit=    (default 20, max 50)
export async function listNotes(req: Request, res: Response): Promise<void> {
  try {
    const { slug } = req.params;
    const {
      subject,
      semester,
      search,
      sort = 'newest',
      page = '1',
      limit = '20',
    } = req.query as Record<string, string>;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
    const offset = (pageNum - 1) * limitNum;

    // Resolve stream
    const stream = await Stream.findOne({ where: { slug, isActive: true } });
    if (!stream) {
      res.status(404).json({ success: false, message: 'Stream not found' });
      return;
    }

    // Resolve subject filter (accepts UUID or slug)
    let subjectId: string | undefined;
    if (subject) {
      // UUID pattern
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(subject);
      if (isUuid) {
        subjectId = subject;
      } else {
        const found = await NoteSubject.findOne({
          where: { slug: subject, streamId: stream.id },
        });
        subjectId = found?.id;
      }
    }

    // Build WHERE conditions
    const conditions: string[] = [
      `n.status = 'published'`,
      `ns.stream_id = :streamId`,
    ];
    const replacements: Record<string, unknown> = { streamId: stream.id, limit: limitNum, offset };

    if (subjectId) {
      conditions.push(`n.subject_id = :subjectId`);
      replacements['subjectId'] = subjectId;
    }
    if (semester) {
      conditions.push(`n.semester_or_year ILIKE :semester`);
      replacements['semester'] = `%${semester}%`;
    }
    if (search) {
      conditions.push(`(n.title ILIKE :search OR n.description ILIKE :search)`);
      replacements['search'] = `%${search}%`;
    }

    // Sort
    const ORDER_MAP: Record<string, string> = {
      newest: `n.created_at DESC`,
      most_viewed: `n.view_count DESC`,
      a_z: `n.title ASC`,
    };
    const orderClause = ORDER_MAP[sort] ?? ORDER_MAP['newest'];

    const whereClause = conditions.join(' AND ');

    // Count query
    const [{ total }] = await sequelize.query<{ total: string }>(
      `SELECT COUNT(n.id)::text AS total
       FROM notes n
       JOIN note_subjects ns ON ns.id = n.subject_id
       WHERE ${whereClause}`,
      { replacements, type: QueryTypes.SELECT }
    );

    // Data query — note: pdf_url is intentionally excluded
    const rows = await sequelize.query<{
      id: string;
      title: string;
      description: string | null;
      thumbnail_url: string | null;
      pages: number | null;
      semester_or_year: string | null;
      language: string;
      view_count: number;
      download_count: number;
      created_at: string;
      subject_id: string;
      subject_name: string;
      subject_slug: string;
    }>(
      `SELECT
         n.id,
         n.title,
         n.description,
         n.thumbnail_url,
         n.pages,
         n.semester_or_year,
         n.language,
         n.view_count,
         n.download_count,
         n.created_at,
         ns.id   AS subject_id,
         ns.name AS subject_name,
         ns.slug AS subject_slug
       FROM   notes n
       JOIN   note_subjects ns ON ns.id = n.subject_id
       WHERE  ${whereClause}
       ORDER  BY ${orderClause}
       LIMIT  :limit OFFSET :offset`,
      { replacements, type: QueryTypes.SELECT }
    );

    const totalCount = parseInt(total, 10);
    const totalPages = Math.ceil(totalCount / limitNum);

    res.json({
      success: true,
      data: {
        stream: { id: stream.id, name: stream.name, slug: stream.slug },
        notes: rows.map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          thumbnailUrl: r.thumbnail_url,
          pages: r.pages,
          semesterOrYear: r.semester_or_year,
          language: r.language,
          viewCount: r.view_count,
          downloadCount: r.download_count,
          createdAt: r.created_at,
          subject: {
            id: r.subject_id,
            name: r.subject_name,
            slug: r.subject_slug,
          },
        })),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: totalCount,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1,
        },
      },
    });
  } catch (err) {
    logger.error('[notes] listNotes error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch notes' });
  }
}

// ─── GET /api/notes/:id ───────────────────────────────────────────────────────
// Returns note metadata + a short-lived signed viewer URL.
// NEVER returns the raw pdf_url.
export async function getNote(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const user = getUser(req);

    // Validate UUID format to prevent DB errors
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      res.status(400).json({ success: false, message: 'Invalid note ID format' });
      return;
    }

    const note = await Note.findOne({
      where: { id, status: 'published' },
      include: [
        {
          model: NoteSubject,
          as: 'subject',
          include: [{ model: Stream, as: 'stream', attributes: ['id', 'name', 'slug', 'icon'] }],
        },
      ],
    });

    if (!note) {
      res.status(404).json({ success: false, message: 'Note not found' });
      return;
    }

    // Viewer key: authenticated user ID preferred, fallback to IP
    const viewerKey = user?.userId ?? req.ip ?? 'anon';

    // Track view (debounced — no double-counting on refresh)
    void viewTracker.recordView(id, viewerKey);

    // Generate secure signed URL for the PDF viewer
    let viewerUrl: string;
    let viewerUrlExpiresIn: number;
    try {
      viewerUrl = await storageService.getSignedUrl(note.pdfUrl);
      viewerUrlExpiresIn = storageService.urlTtlSeconds;
    } catch (storageErr) {
      logger.error(`[notes] Failed to generate signed URL for note ${id}:`, storageErr);
      res.status(503).json({
        success: false,
        message: 'Note viewer temporarily unavailable. Please try again.',
      });
      return;
    }

    // Serialize — deliberately exclude pdfUrl from response
    const noteJson = note.toJSON() as NoteAttributes;
    const subject = (note as any).subject;
    const stream = subject?.stream;

    res.json({
      success: true,
      data: {
        id: noteJson.id,
        title: noteJson.title,
        description: noteJson.description,
        thumbnailUrl: noteJson.thumbnailUrl,
        pages: noteJson.pages,
        semesterOrYear: noteJson.semesterOrYear,
        language: noteJson.language,
        viewCount: noteJson.viewCount,
        downloadCount: noteJson.downloadCount,
        createdAt: noteJson.createdAt,
        subject: subject
          ? { id: subject.id, name: subject.name, slug: subject.slug }
          : null,
        stream: stream
          ? { id: stream.id, name: stream.name, slug: stream.slug, icon: stream.icon }
          : null,
        // Secure viewer access
        viewer: {
          url: viewerUrl,
          expiresInSeconds: viewerUrlExpiresIn,
          // Client should treat this URL as single-use / non-shareable
        },
      },
    });
  } catch (err) {
    logger.error('[notes] getNote error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch note' });
  }
}

// Local re-import for type narrowing inside getNote
import type { NoteAttributes } from '../models/Note.model';

// ─── GET /api/notes/:id/view ──────────────────────────────────────────────────
// Streams the PDF bytes from R2 through the backend so the frontend can embed
// it in an <iframe> without cross-origin / X-Frame-Options issues.
// Requires auth (same as getNote).
export async function streamPdf(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const user = getUser(req);
  logger.info(`[streamPdf] START id=${id} user=${user?.userId ?? 'NONE'} range=${req.headers['range'] ?? 'none'} token=${req.query.token ? 'present' : 'MISSING'}`);
  try {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      logger.warn(`[streamPdf] REJECT invalid ID: ${id}`);
      res.status(400).json({ success: false, message: 'Invalid note ID' });
      return;
    }

    const note = await Note.findOne({ where: { id, status: 'published' } });
    if (!note) {
      logger.warn(`[streamPdf] REJECT note not found: ${id}`);
      res.status(404).json({ success: false, message: 'Note not found' });
      return;
    }

    logger.info(`[streamPdf] Note found: title="${note.title}" pdfUrl="${note.pdfUrl}"`);

    // Forward the browser's Range header so Chrome PDF viewer can request pages
    // efficiently without downloading the entire file at once.
    const rangeHeader = req.headers['range'] as string | undefined;

    // Stream directly via AWS SDK credentials — no presigned URL, no CORS issues.
    let streamResult: Awaited<ReturnType<typeof storageService.streamObject>>;
    try {
      streamResult = await storageService.streamObject(note.pdfUrl, rangeHeader);
      logger.info(`[streamPdf] R2 stream OK: status=${streamResult.statusCode} contentLength=${streamResult.contentLength} contentType=${streamResult.contentType}`);
    } catch (storageErr) {
      logger.error(`[streamPdf] R2 STREAM FAILED for note ${id} key="${note.pdfUrl}":`, storageErr);
      res.status(503).json({ success: false, message: 'PDF temporarily unavailable' });
      return;
    }

    const { body, contentLength, contentRange, acceptRanges, statusCode } = streamResult;

    const frameAncestors = [
      "'self'",
      'https://careerpilot.software',
      'https://www.careerpilot.software',
      'http://localhost:3000',
    ].join(' ');

    // 206 for range requests, 200 for full-file requests
    res.status(statusCode === 206 ? 206 : 200);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(note.title)}.pdf"`);
    res.setHeader('Accept-Ranges', acceptRanges || 'bytes');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (contentLength !== undefined) res.setHeader('Content-Length', String(contentLength));
    if (contentRange)               res.setHeader('Content-Range', contentRange);

    // CRITICAL: Remove X-Frame-Options: DENY set by global Helmet/extraSecurityHeaders.
    // Without this, Chrome REFUSES to render the PDF inside our iframe — the root cause
    // of the blank viewer. CSP frame-ancestors is the modern replacement.
    res.removeHeader('X-Frame-Options');
    res.setHeader('Content-Security-Policy', `frame-ancestors ${frameAncestors}`);

    // ── Stream chunks using for-await-of async iteration ───────────────────────
    // This works with AWS SDK v3 SdkStream regardless of Node.js version, because
    // SdkStream implements AsyncIterable<Uint8Array> — no .pipe() dependency.
    // Only a few KB are in memory at a time; OOM-safe even for 200 MB files.
    try {
      for await (const chunk of body as AsyncIterable<Uint8Array>) {
        // write() returns false when the internal buffer is full — pause until drained
        if (!res.write(chunk)) {
          await new Promise<void>(resolve => res.once('drain', resolve));
        }
        // Stop streaming if client disconnected mid-download
        if (res.destroyed) break;
      }
      if (!res.destroyed) res.end();
    } catch (streamErr) {
      logger.error(`[notes] streamPdf: chunk error for note ${id}:`, streamErr);
      if (!res.destroyed) res.destroy();
    }

  } catch (err) {
    logger.error('[notes] streamPdf error:', err);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: 'Failed to stream PDF' });
    }
  }
}


// ─── POST /api/notes/:id/create-payment ──────────────────────────────────────
export async function createPayment(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const user = getUser(req);
    if (!user) { res.status(401).json({ success: false, message: 'Authentication required' }); return; }

    // Validate UUID
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      res.status(400).json({ success: false, message: 'Invalid note ID' }); return;
    }

    const note = await Note.findOne({ where: { id, status: 'published' } });
    if (!note) { res.status(404).json({ success: false, message: 'Note not found' }); return; }

    // ── Check if already paid — return download URL immediately ──────────────
    const paidPurchase = await NotePurchase.findOne({
      where: { userId: user.userId, noteId: id, paymentStatus: 'paid' },
    });
    if (paidPurchase) {
      const signedUrl = await storageService.getSignedUrl(note.pdfUrl);
      res.json({
        success: true,
        alreadyPaid: true,
        data: {
          downloadUrl:      signedUrl,
          expiresInSeconds: storageService.urlTtlSeconds,
          noteTitle:        note.title,
        },
      });
      return;
    }

    // ── Check if a non-expired pending QR exists ──────────────────────────────
    const pendingPurchase = await NotePurchase.findOne({
      where: { userId: user.userId, noteId: id, paymentStatus: 'pending' },
      order: [['purchased_at', 'DESC']],
    });
    // If pending purchase exists we'll return it below after fetching price

    // ── Read flat price from app_settings ────────────────────────────────────
    const [priceSetting] = await sequelize.query<{ value: string }>(
      `SELECT value FROM app_settings WHERE key = 'notes_download_price_paise' LIMIT 1`,
      { type: QueryTypes.SELECT }
    );
    const priceInPaise = priceSetting ? parseInt(priceSetting.value, 10) : 4900;

    if (pendingPurchase) {
      // Return existing QR so user doesn't get charged twice
      res.json({
        success: true,
        alreadyPaid: false,
        data: {
          purchaseId:  pendingPurchase.id,
          priceInPaise,
          noteTitle:   note.title,
          // We don't store the QR image URL — client must regenerate if modal was closed
          // Treat as new QR needed if no cached image
          needsNewQr: true,
        },
      });
      return;
    }

    // ── Create fresh Razorpay QR code ─────────────────────────────────────────
    const qr = await createQrCode(id, user.userId, priceInPaise);

    // ── Persist pending purchase row ──────────────────────────────────────────
    const purchase = await NotePurchase.create({
      userId:            user.userId,
      noteId:            id,
      amount:            priceInPaise,
      razorpayQrCodeId:  qr.qrCodeId,
      paymentStatus:     'pending',
    });

    res.status(201).json({
      success: true,
      alreadyPaid: false,
      data: {
        purchaseId:  purchase.id,
        qrImageUrl:  qr.imageUrl,
        expiresAt:   qr.closeBy,          // Unix timestamp
        priceInPaise,
        noteTitle:   note.title,
        needsNewQr:  false,
      },
    });
  } catch (err) {
    logger.error('[notes] createPayment error:', err);
    res.status(500).json({ success: false, message: 'Failed to create payment' });
  }
}

// ─── GET /api/notes/:id/purchase-status?purchase_id= ─────────────────────────
export async function getPurchaseStatus(req: Request, res: Response): Promise<void> {
  try {
    const user = getUser(req);
    if (!user) { res.status(401).json({ success: false, message: 'Authentication required' }); return; }

    const { purchase_id } = req.query as Record<string, string>;
    if (!purchase_id) { res.status(400).json({ success: false, message: 'purchase_id is required' }); return; }

    const purchase = await NotePurchase.findOne({
      where: { id: purchase_id, userId: user.userId },
    });
    if (!purchase) { res.status(404).json({ success: false, message: 'Purchase not found' }); return; }

    res.json({
      success: true,
      data: {
        status:            purchase.paymentStatus,
        razorpayPaymentId: purchase.razorpayPaymentId,
      },
    });
  } catch (err) {
    logger.error('[notes] getPurchaseStatus error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch purchase status' });
  }
}

// ─── GET /api/notes/:id/download ─────────────────────────────────────────────
export async function downloadNote(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const user = getUser(req);
    if (!user) { res.status(401).json({ success: false, message: 'Authentication required' }); return; }

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      res.status(400).json({ success: false, message: 'Invalid note ID' }); return;
    }

    // Server-side payment gate — NEVER trust the frontend
    const paidPurchase = await NotePurchase.findOne({
      where: { userId: user.userId, noteId: id, paymentStatus: 'paid' },
    });
    if (!paidPurchase) {
      res.status(402).json({ success: false, message: 'Payment required to download this note' });
      return;
    }

    const note = await Note.findByPk(id);
    if (!note) { res.status(404).json({ success: false, message: 'Note not found' }); return; }

    // Generate fresh signed URL
    const signedUrl = await storageService.getSignedUrl(note.pdfUrl);

    // Increment download_count (fire-and-forget)
    void Note.increment('downloadCount', { where: { id } });

    res.json({
      success: true,
      data: {
        downloadUrl:      signedUrl,
        expiresInSeconds: storageService.urlTtlSeconds,
        noteTitle:        note.title,
      },
    });
  } catch (err) {
    logger.error('[notes] downloadNote error:', err);
    res.status(500).json({ success: false, message: 'Failed to generate download link' });
  }
}

// ─── GET /api/notes/my-purchases ─────────────────────────────────────────────
export async function listMyPurchases(req: Request, res: Response): Promise<void> {
  try {
    const user = getUser(req);
    if (!user) { res.status(401).json({ success: false, message: 'Authentication required' }); return; }

    const rows = await sequelize.query<{
      id: string; note_id: string; amount: number; purchased_at: string;
      razorpay_payment_id: string | null;
      title: string; thumbnail_url: string | null;
      subject_name: string; stream_name: string; stream_slug: string;
    }>(
      `SELECT
         np.id, np.note_id, np.amount, np.purchased_at, np.razorpay_payment_id,
         n.title, n.thumbnail_url,
         ns.name AS subject_name,
         s.name  AS stream_name,
         s.slug  AS stream_slug
       FROM   note_purchases np
       JOIN   notes n          ON n.id = np.note_id
       JOIN   note_subjects ns ON ns.id = n.subject_id
       JOIN   streams s        ON s.id = ns.stream_id
       WHERE  np.user_id = :userId
         AND  np.payment_status = 'paid'
       ORDER  BY np.purchased_at DESC`,
      { replacements: { userId: user.userId }, type: QueryTypes.SELECT }
    );

    res.json({
      success: true,
      data: rows.map(r => ({
        purchaseId:       r.id,
        noteId:           r.note_id,
        amountInPaise:    r.amount,
        purchasedAt:      r.purchased_at,
        razorpayPaymentId: r.razorpay_payment_id,
        note: {
          id:           r.note_id,
          title:        r.title,
          thumbnailUrl: r.thumbnail_url,
          subjectName:  r.subject_name,
          streamName:   r.stream_name,
          streamSlug:   r.stream_slug,
        },
      })),
    });
  } catch (err) {
    logger.error('[notes] listMyPurchases error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch purchases' });
  }
}