import { Router } from 'express';
import multer from 'multer';
import os from 'os';
import { authenticateToken, requireAdmin } from '../middleware/auth';
import {
  listAllStreams, createStream, updateStream, deleteStream,
  listAllSubjects, createSubject, updateSubject, deleteSubject,
  listAllNotes, createNote, updateNote, deleteNote, toggleNoteStatus,
  requestUploadUrl, commitNote,
  getSettings, updateSettings,
  getAnalytics,
} from '../controllers/admin.controller';

const router = Router();

// ─── All admin routes require auth + admin role ───────────────────────────────
router.use(authenticateToken);
router.use(requireAdmin);

// ─── Multer (disk storage — avoids buffering large PDFs in RAM) ───────────────
// Using diskStorage writes the incoming PDF to /tmp while it uploads, keeping
// RAM usage low even for 200 MB files.  The controller reads the temp file and
// streams it to Cloudflare R2, then removes the temp file.
const MAX_FILE_SIZE_MB = 200;
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, os.tmpdir()),
    filename:    (_req, _file, cb) => cb(null, `note_${Date.now()}_${Math.random().toString(36).slice(2)}.pdf`),
  }),
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are accepted'));
    }
  },
});

// ─── Streams ──────────────────────────────────────────────────────────────────
router.get   ('/streams',     listAllStreams);
router.post  ('/streams',     createStream);
router.put   ('/streams/:id', updateStream);
router.delete('/streams/:id', deleteStream);

// ─── Subjects ─────────────────────────────────────────────────────────────────
router.get   ('/subjects',     listAllSubjects);
router.post  ('/subjects',     createSubject);
router.put   ('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

// ─── Notes ────────────────────────────────────────────────────────────────────
// IMPORTANT: specific sub-paths MUST come before generic POST /notes
router.post  ('/notes/upload-url',   requestUploadUrl);   // Step 1: get presigned URL → browser uploads directly to R2
router.post  ('/notes/commit',       commitNote);          // Step 3: save DB record after direct upload
router.get   ('/notes',              listAllNotes);
router.post  ('/notes',              upload.single('file'), createNote); // legacy (small files only)
router.put   ('/notes/:id',          updateNote);
router.patch ('/notes/:id/status',   toggleNoteStatus);
router.delete('/notes/:id',          deleteNote);

// ─── Settings ────────────────────────────────────────────────────────────────
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

// ─── Analytics ───────────────────────────────────────────────────────────────
router.get('/analytics', getAnalytics);

// ─── Multer error handler ─────────────────────────────────────────────────────
router.use((err: any, _req: any, res: any, next: any) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        message: `File too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`,
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err?.message === 'Only PDF files are accepted') {
    return res.status(400).json({ success: false, message: err.message });
  }
  next(err);
});

export default router;
