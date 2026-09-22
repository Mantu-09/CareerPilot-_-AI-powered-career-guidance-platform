import { Router } from 'express';
import multer from 'multer';
import { authenticateToken, requireAdmin } from '../middleware/auth';
import {
  listAllStreams, createStream, updateStream, deleteStream,
  listAllSubjects, createSubject, updateSubject, deleteSubject,
  listAllNotes, createNote, updateNote, deleteNote, toggleNoteStatus,
  getSettings, updateSettings,
  getAnalytics,
} from '../controllers/admin.controller';

const router = Router();

// ─── All admin routes require auth + admin role ───────────────────────────────
router.use(authenticateToken);
router.use(requireAdmin);

// ─── Multer (memory storage — PDF validated + buffered for upload) ────────────
const MAX_FILE_SIZE_MB = 200;
const upload = multer({
  storage: multer.memoryStorage(),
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
router.get   ('/notes',              listAllNotes);
router.post  ('/notes',              upload.single('file'), createNote);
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
