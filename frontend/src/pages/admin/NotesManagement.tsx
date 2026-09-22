import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Plus, Edit2, Trash2, ChevronDown, ChevronRight, Upload, Eye,
  EyeOff, CheckCircle, XCircle, RefreshCw, X, Save, FileText,
  Layers, BookOpen, Search, ToggleLeft, ToggleRight, Loader2, AlertCircle,
  FolderOpen
} from 'lucide-react';
import { notesAdminApi, AdminStream, AdminSubject, AdminNote } from '../../services/notesApi';

// ─── Shared helpers ───────────────────────────────────────────────────────────
const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^\w\s-]/g,'').replace(/[\s_]+/g,'-').replace(/^-+|-+$/g,'');

const StatusBadge: React.FC<{ status: AdminNote['status'] }> = ({ status }) => {
  const cfg = {
    published: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
    draft:     'bg-yellow-100  dark:bg-yellow-900/40  text-yellow-700  dark:text-yellow-300',
    archived:  'bg-gray-100   dark:bg-gray-700        text-gray-600    dark:text-gray-400',
  };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cfg[status]}`}>{status}</span>;
};

// ─── Stream Modal ─────────────────────────────────────────────────────────────
interface StreamModalProps {
  initial?: Partial<AdminStream>;
  onSave: (data: Partial<AdminStream>) => Promise<void>;
  onClose: () => void;
}
const StreamModal: React.FC<StreamModalProps> = ({ initial, onSave, onClose }) => {
  const [name, setName]           = useState(initial?.name        || '');
  const [slug, setSlug]           = useState(initial?.slug        || '');
  const [icon, setIcon]           = useState(initial?.icon        || '');
  const [desc, setDesc]           = useState(initial?.description || '');
  const [order, setOrder]         = useState(initial?.order       ?? 0);
  const [isActive, setIsActive]   = useState(initial?.isActive    ?? true);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');

  const handleNameChange = (v: string) => {
    setName(v);
    if (!initial?.id) setSlug(slugify(v));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Name is required'); return; }
    setSaving(true); setError('');
    try {
      await onSave({ name: name.trim(), slug: slug.trim() || slugify(name), icon, description: desc, order, isActive });
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">
            {initial?.id ? 'Edit Stream' : 'New Stream'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"><X className="w-5 h-5"/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl">{error}</p>}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name *</label>
            <input value={name} onChange={e => handleNameChange(e.target.value)} placeholder="Engineering" required
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Slug *</label>
            <input value={slug} onChange={e => setSlug(e.target.value)} placeholder="engineering" required
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono text-sm"/>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Icon (emoji)</label>
              <input value={icon} onChange={e => setIcon(e.target.value)} placeholder="⚙️" maxLength={10}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 text-2xl text-center"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Order</label>
              <input type="number" value={order} min={0} onChange={e => setOrder(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"/>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2} placeholder="Short description…"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"/>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setIsActive(v => !v)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
              {isActive ? <ToggleRight className="w-4 h-4"/> : <ToggleLeft className="w-4 h-4"/>}
              {isActive ? 'Active' : 'Inactive'}
            </button>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4"/>} Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Subject Modal ────────────────────────────────────────────────────────────
interface SubjectModalProps {
  streams: AdminStream[];
  initial?: Partial<AdminSubject> & { streamId?: string };
  defaultStreamId?: string;
  onSave: (data: { name: string; slug?: string; streamId: string }) => Promise<void>;
  onClose: () => void;
}
const SubjectModal: React.FC<SubjectModalProps> = ({ streams, initial, defaultStreamId, onSave, onClose }) => {
  const [name, setName]         = useState(initial?.name    || '');
  const [slug, setSlug]         = useState(initial?.slug    || '');
  const [streamId, setStreamId] = useState(initial?.streamId || defaultStreamId || streams[0]?.id || '');
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Name is required'); return; }
    if (!streamId)    { setError('Stream is required'); return; }
    setSaving(true); setError('');
    try {
      await onSave({ name: name.trim(), slug: slug.trim() || undefined, streamId });
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">{initial?.id ? 'Edit Subject' : 'New Subject'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"><X className="w-5 h-5"/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl">{error}</p>}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stream *</label>
            <select value={streamId} onChange={e => setStreamId(e.target.value)} required
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500">
              {streams.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject Name *</label>
            <input value={name} onChange={e => { setName(e.target.value); if (!initial?.id) setSlug(slugify(e.target.value)); }} placeholder="Data Structures" required
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Slug (auto-generated)</label>
            <input value={slug} onChange={e => setSlug(e.target.value)} placeholder="data-structures"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 font-mono text-sm"/>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4"/>} Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Upload Note Modal ────────────────────────────────────────────────────────
interface UploadModalProps {
  streams: AdminStream[];
  defaultStreamId?: string;
  defaultSubjectId?: string;
  onDone: (note: AdminNote) => void;
  onClose: () => void;
}
const UploadModal: React.FC<UploadModalProps> = ({ streams, defaultStreamId, defaultSubjectId, onDone, onClose }) => {
  const [title, setTitle]             = useState('');
  const [desc, setDesc]               = useState('');
  const [streamId, setStreamId]       = useState(defaultStreamId || streams[0]?.id || '');
  const [subjectId, setSubjectId]     = useState(defaultSubjectId || '');
  const [subjects, setSubjects]       = useState<AdminSubject[]>([]);
  const [semester, setSemester]       = useState('');
  const [language, setLanguage]       = useState('English');
  const [status, setStatus]           = useState<'draft' | 'published'>('published');
  const [file, setFile]               = useState<File | null>(null);
  const [progress, setProgress]       = useState(0);
  const [uploading, setUploading]     = useState(false);
  const [error, setError]             = useState('');
  const fileRef                       = useRef<HTMLInputElement>(null);

  // Load subjects when stream changes; preserve a pre-selected subjectId if it belongs to this stream
  useEffect(() => {
    if (!streamId) return;
    notesAdminApi.getSubjects(streamId)
      .then(subs => {
        setSubjects(subs);
        // Keep defaultSubjectId if it belongs to the loaded subjects, otherwise fall back to first
        setSubjectId(prev => {
          const keeps = subs.find(s => s.id === prev);
          return keeps ? prev : (subs[0]?.id || '');
        });
      })
      .catch(() => {});
  }, [streamId]);

  const handleFile = (f: File | null) => {
    if (!f) return;
    if (f.type !== 'application/pdf') { setError('Only PDF files accepted'); return; }
    if (f.size > 200 * 1024 * 1024)  { setError('File exceeds 200 MB limit'); return; }
    setError(''); setFile(f);
    if (!title) setTitle(f.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' '));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0] || null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file)         { setError('PDF file is required'); return; }
    if (!title.trim()) { setError('Title is required'); return; }
    if (!subjectId)    { setError('Subject is required'); return; }
    setUploading(true); setError(''); setProgress(0);

    try {
      // ── Step 1: get a presigned PUT URL from backend (tiny JSON request) ──
      const { uploadUrl, key, noteId } = await notesAdminApi.requestUploadUrl(file.name, file.size);

      // ── Step 2: PUT file DIRECTLY to Cloudflare R2 (bypasses Render server) ──
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', uploadUrl);
        xhr.setRequestHeader('Content-Type', 'application/pdf');
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error(`R2 upload failed: HTTP ${xhr.status}`));
        };
        xhr.onerror = () => reject(new Error('Network error during upload to storage'));
        xhr.send(file);
      });

      // ── Step 3: tell backend to save the DB record ──
      const note = await notesAdminApi.commitNote({
        noteId,
        key,
        title:          title.trim(),
        subjectId,
        description:    desc      || undefined,
        semesterOrYear: semester  || undefined,
        language,
        status,
      });
      onDone(note);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Upload failed');
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg my-4">
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <Upload className="w-5 h-5 text-teal-600"/> Upload Note
          </h2>
          <button onClick={onClose} disabled={uploading} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"><X className="w-5 h-5"/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl">
              <AlertCircle className="w-4 h-4 flex-shrink-0"/>{error}
            </div>
          )}

          {/* Drop zone */}
          <div
            onDrop={handleDrop} onDragOver={e => e.preventDefault()}
            onClick={() => !uploading && fileRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${file ? 'border-teal-400 bg-teal-50 dark:bg-teal-900/20' : 'border-gray-200 dark:border-gray-600 hover:border-teal-400 hover:bg-teal-50/50 dark:hover:bg-teal-900/10'}`}
          >
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={e => handleFile(e.target.files?.[0] || null)}/>
            {file ? (
              <div className="flex items-center justify-center gap-3 text-teal-700 dark:text-teal-300">
                <FileText className="w-8 h-8"/>
                <div className="text-left">
                  <p className="font-semibold text-sm">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
              </div>
            ) : (
              <>
                <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2"/>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Drop PDF here or click to browse</p>
                <p className="text-xs text-gray-400 mt-1">Max 200 MB · PDF only</p>
              </>
            )}
          </div>

          {uploading && (
            <div>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Uploading…</span><span>{progress}%</span>
              </div>
              <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-teal-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}/>
              </div>
              <p className="text-xs text-gray-400 mt-1">Thumbnail auto-generates from page 1 after upload</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} required placeholder="Data Structures — Sem 3"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"/>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stream *</label>
              <select value={streamId} onChange={e => setStreamId(e.target.value)} required
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm">
                {streams.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject *</label>
              <select value={subjectId} onChange={e => setSubjectId(e.target.value)} required
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm">
                <option value="">— Select —</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Semester / Year</label>
              <input value={semester} onChange={e => setSemester(e.target.value)} placeholder="Sem 3 / 2024"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</label>
              <select value={language} onChange={e => setLanguage(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm">
                {['English','Hindi','Bengali','Marathi','Tamil','Telugu','Kannada','Gujarati','Punjabi','Odia'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2} placeholder="Short description…"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none text-sm"/>
          </div>
          {/* Publish / Draft toggle — clear two-option selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Visibility *</label>
            <div className="grid grid-cols-2 gap-2">
              <button type="button"
                onClick={() => setStatus('published')}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                  status === 'published'
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                    : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-400 hover:border-gray-300'
                }`}
              >
                <Eye className="w-4 h-4"/>
                Publish Now
                {status === 'published' && <CheckCircle className="w-3.5 h-3.5 ml-auto"/>}
              </button>
              <button type="button"
                onClick={() => setStatus('draft')}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                  status === 'draft'
                    ? 'border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300'
                    : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-400 hover:border-gray-300'
                }`}
              >
                <EyeOff className="w-4 h-4"/>
                Save as Draft
                {status === 'draft' && <CheckCircle className="w-3.5 h-3.5 ml-auto"/>}
              </button>
            </div>
            {status === 'draft' && (
              <p className="mt-1.5 text-xs text-yellow-600 dark:text-yellow-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3"/> Draft notes are NOT visible to students. Switch to "Publish Now" to make it live.
              </p>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={uploading} className="px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={uploading || !file} className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center gap-2">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Upload className="w-4 h-4"/>}
              {uploading
                ? `Uploading ${progress}%`
                : status === 'published' ? 'Upload & Publish' : 'Upload as Draft'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
type Tab = 'streams' | 'subjects' | 'notes';

const NotesManagement: React.FC = () => {
  const [tab, setTab]             = useState<Tab>('streams');
  const [streams, setStreams]     = useState<AdminStream[]>([]);
  const [subjects, setSubjects]   = useState<AdminSubject[]>([]);
  const [notes, setNotes]         = useState<AdminNote[]>([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filterStream, setFilterStream] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  // Inline expand: which stream's subjects are shown in the streams table
  const [expandedStreamId, setExpandedStreamId] = useState<string | null>(null);
  const [expandedSubjects, setExpandedSubjects] = useState<AdminSubject[]>([]);
  const [expandLoading, setExpandLoading]       = useState(false);
  // Pre-fill for upload modal when launched from stream/subject quick-action
  const [uploadDefaults, setUploadDefaults] = useState<{ streamId?: string; subjectId?: string }>({});

  // Modals
  const [streamModal, setStreamModal]   = useState<null | Partial<AdminStream>>(null);
  const [subjectModal, setSubjectModal] = useState<null | (Partial<AdminSubject> & { streamId?: string })>(null);
  const [uploadModal, setUploadModal]   = useState(false);
  const [editNoteModal, setEditNoteModal] = useState<AdminNote | null>(null);
  const [toast, setToast]               = useState('');

  // ── Expand a stream row inline to show its subjects ───────────────────────
  const toggleExpandStream = async (streamId: string) => {
    if (expandedStreamId === streamId) {
      setExpandedStreamId(null);
      setExpandedSubjects([]);
      return;
    }
    setExpandedStreamId(streamId);
    setExpandLoading(true);
    try {
      const subs = await notesAdminApi.getSubjects(streamId);
      setExpandedSubjects(subs);
    } catch { setExpandedSubjects([]); }
    setExpandLoading(false);
  };

  // ── Quick-launch helpers ──────────────────────────────────────────────────
  const quickAddSubject = (streamId: string) => {
    setSubjectModal({ streamId });
  };

  const quickUploadNote = (streamId?: string, subjectId?: string) => {
    setUploadDefaults({ streamId, subjectId });
    setUploadModal(true);
  };

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  // ── Fetch ────────────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, sub, n] = await Promise.all([
        notesAdminApi.getStreams(),
        notesAdminApi.getSubjects(),
        notesAdminApi.getNotes({ limit: 100 }).then(r => r.notes),
      ]);
      setStreams(s); setSubjects(sub); setNotes(n);
    } catch { /* silent */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Stream actions ───────────────────────────────────────────────────────
  const handleSaveStream = async (data: Partial<AdminStream>) => {
    if (streamModal?.id) {
      const updated = await notesAdminApi.updateStream(streamModal.id, data);
      setStreams(prev => prev.map(s => s.id === updated.id ? { ...s, ...updated } : s));
    } else {
      const created = await notesAdminApi.createStream(data);
      setStreams(prev => [...prev, created]);
    }
    showToast('Stream saved ✓');
  };
  const handleDeleteStream = async (id: string) => {
    if (!window.confirm('Deactivate this stream? (soft-delete, reversible)')) return;
    await notesAdminApi.deleteStream(id);
    setStreams(prev => prev.map(s => s.id === id ? { ...s, isActive: false } : s));
    showToast('Stream deactivated');
  };

  // ── Subject actions ──────────────────────────────────────────────────────
  const handleSaveSubject = async (data: { name: string; slug?: string; streamId: string }) => {
    if (subjectModal?.id) {
      const updated = await notesAdminApi.updateSubject(subjectModal.id, { name: data.name, slug: data.slug });
      setSubjects(prev => prev.map(s => s.id === subjectModal.id ? { ...s, ...updated } : s));
      // Refresh inline panel if the updated subject's stream is expanded
      if (expandedStreamId && (updated as any).streamId === expandedStreamId) {
        const subs = await notesAdminApi.getSubjects(expandedStreamId);
        setExpandedSubjects(subs);
      }
    } else {
      const created = await notesAdminApi.createSubject(data);
      setSubjects(prev => [...prev, created]);
      // Refresh inline panel if the new subject belongs to the currently expanded stream
      if (expandedStreamId === data.streamId) {
        const subs = await notesAdminApi.getSubjects(expandedStreamId);
        setExpandedSubjects(subs);
      }
    }
    showToast('Subject saved ✓');
  };
  const handleDeleteSubject = async (id: string) => {
    if (!window.confirm('Delete this subject? This will fail if notes exist under it.')) return;
    try {
      await notesAdminApi.deleteSubject(id);
      setSubjects(prev => prev.filter(s => s.id !== id));
      showToast('Subject deleted');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Delete failed');
    }
  };

  // ── Note actions ─────────────────────────────────────────────────────────
  const handleToggleNoteStatus = async (note: AdminNote) => {
    const next: AdminNote['status'] = note.status === 'published' ? 'draft' : 'published';
    await notesAdminApi.toggleNoteStatus(note.id, next);
    setNotes(prev => prev.map(n => n.id === note.id ? { ...n, status: next } : n));
    showToast(`Note ${next}`);
  };
  const handleDeleteNote = async (id: string) => {
    if (!window.confirm('Delete this note and its PDF? This cannot be undone.')) return;
    await notesAdminApi.deleteNote(id);
    setNotes(prev => prev.filter(n => n.id !== id));
    showToast('Note deleted');
  };

  // ── Filtered lists ───────────────────────────────────────────────────────
  const filteredStreams  = streams.filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase()));
  const filteredSubjects = subjects.filter(s =>
    (!search || s.name.toLowerCase().includes(search.toLowerCase())) &&
    (!filterStream || s.streamId === filterStream)
  );
  const filteredNotes = notes.filter(n =>
    (!search || n.title.toLowerCase().includes(search.toLowerCase())) &&
    (!filterStream || n.stream.id === filterStream) &&
    (!filterStatus || n.status === filterStatus)
  );

  // ── Tabs config ──────────────────────────────────────────────────────────
  const tabs: { key: Tab; label: string; icon: React.ReactNode; count: number }[] = [
    { key: 'streams',  label: 'Streams',  icon: <Layers className="w-4 h-4"/>,   count: streams.length },
    { key: 'subjects', label: 'Subjects', icon: <BookOpen className="w-4 h-4"/>, count: subjects.length },
    { key: 'notes',    label: 'Notes',    icon: <FileText className="w-4 h-4"/>, count: notes.length },
  ];

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-5 py-3 rounded-xl shadow-2xl font-medium text-sm flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-4 h-4 text-emerald-400 dark:text-emerald-600"/>{toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">📒 Handwritten Notes</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage streams, subjects, and note PDFs</p>
        </div>
        <button onClick={fetchAll} disabled={loading} className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-500 hover:text-teal-600 transition-colors disabled:opacity-50">
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`}/>
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow border border-gray-100 dark:border-gray-700">
        <div className="flex border-b border-gray-100 dark:border-gray-700 px-4">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? 'border-teal-500 text-teal-600 dark:text-teal-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
              {t.icon}{t.label}
              <span className={`px-1.5 py-0.5 rounded-full text-xs ${tab === t.key ? 'bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'}`}>{t.count}</span>
            </button>
          ))}
        </div>

        {/* Filter + Action bar */}
        <div className="flex flex-wrap gap-3 p-4 border-b border-gray-50 dark:border-gray-700/50">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"/>
            <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${tab}…`}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"/>
          </div>
          {(tab === 'subjects' || tab === 'notes') && (
            <select value={filterStream} onChange={e => setFilterStream(e.target.value)}
              className="py-2 px-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">All Streams</option>
              {streams.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          )}
          {tab === 'notes' && (
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="py-2 px-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          )}
          <button
            onClick={() => { if (tab === 'streams') setStreamModal({}); else if (tab === 'subjects') setSubjectModal({}); else setUploadModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4"/>
            {tab === 'streams' ? 'New Stream' : tab === 'subjects' ? 'New Subject' : 'Upload Note'}
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 text-teal-400 animate-spin"/></div>
          ) : (
            <>
              {/* ── STREAMS TAB ── */}
              {tab === 'streams' && (
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>{['','Icon','Name','Slug','Order','Subjects','Notes','Active','Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                    {filteredStreams.length === 0 ? (
                      <tr><td colSpan={9} className="py-12 text-center text-gray-400">No streams yet — create one above</td></tr>
                    ) : filteredStreams.map(s => (
                      <React.Fragment key={s.id}>
                        <tr className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                          {/* expand toggle */}
                          <td className="px-2 py-3 w-8">
                            <button
                              onClick={() => toggleExpandStream(s.id)}
                              className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-teal-600 transition-colors"
                              title={expandedStreamId === s.id ? 'Collapse subjects' : 'Expand subjects'}
                            >
                              {expandedStreamId === s.id
                                ? <ChevronDown className="w-4 h-4"/>
                                : <ChevronRight className="w-4 h-4"/>}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-2xl">{s.icon || '📚'}</td>
                          <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{s.name}</td>
                          <td className="px-4 py-3 font-mono text-xs text-gray-400">{s.slug}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.order}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.subjectCount}</td>
                          <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.notesCount}</td>
                          <td className="px-4 py-3">
                            {s.isActive
                              ? <span className="flex items-center gap-1 text-emerald-600 text-xs font-semibold"><CheckCircle className="w-3.5 h-3.5"/>Active</span>
                              : <span className="flex items-center gap-1 text-gray-400 text-xs font-semibold"><XCircle className="w-3.5 h-3.5"/>Inactive</span>}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1 flex-wrap">
                              {/* Quick: Add Subject */}
                              <button
                                onClick={() => quickAddSubject(s.id)}
                                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-xs font-semibold transition-colors"
                                title="Add a subject to this stream"
                              >
                                <BookOpen className="w-3.5 h-3.5"/> + Subject
                              </button>
                              {/* Quick: Upload Note */}
                              <button
                                onClick={() => quickUploadNote(s.id)}
                                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-semibold transition-colors"
                                title="Upload a note to this stream"
                              >
                                <Upload className="w-3.5 h-3.5"/> + Note
                              </button>
                              {/* Edit */}
                              <button onClick={() => setStreamModal(s)} className="p-1.5 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-900/30 text-gray-500 hover:text-teal-600 transition-colors" title="Edit Stream"><Edit2 className="w-4 h-4"/></button>
                              {/* Deactivate */}
                              <button onClick={() => handleDeleteStream(s.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-500 hover:text-red-600 transition-colors" title="Deactivate"><Trash2 className="w-4 h-4"/></button>
                            </div>
                          </td>
                        </tr>

                        {/* ── Inline subjects panel ── */}
                        {expandedStreamId === s.id && (
                          <tr>
                            <td colSpan={9} className="bg-gray-50/80 dark:bg-gray-700/20 px-0 py-0">
                              <div className="px-8 py-4">
                                <div className="flex items-center justify-between mb-3">
                                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <FolderOpen className="w-4 h-4 text-teal-500"/>
                                    Subjects in <span className="text-teal-600 dark:text-teal-400">{s.name}</span>
                                  </h3>
                                  <button
                                    onClick={() => quickAddSubject(s.id)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                                  >
                                    <Plus className="w-3.5 h-3.5"/> Add Subject
                                  </button>
                                </div>

                                {expandLoading ? (
                                  <div className="flex items-center gap-2 text-gray-400 text-sm py-4">
                                    <Loader2 className="w-4 h-4 animate-spin"/> Loading subjects…
                                  </div>
                                ) : expandedSubjects.length === 0 ? (
                                  <div className="py-6 text-center">
                                    <BookOpen className="w-10 h-10 mx-auto text-gray-200 dark:text-gray-600 mb-2"/>
                                    <p className="text-sm text-gray-400">No subjects yet for this stream.</p>
                                    <button
                                      onClick={() => quickAddSubject(s.id)}
                                      className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                                    >
                                      <Plus className="w-4 h-4"/> Add First Subject
                                    </button>
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                    {expandedSubjects.map(sub => (
                                      <div
                                        key={sub.id}
                                        className="flex items-center justify-between gap-2 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl px-3 py-2.5 group"
                                      >
                                        <div className="min-w-0">
                                          <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{sub.name}</p>
                                          <p className="text-xs text-gray-400 font-mono truncate">{sub.slug}</p>
                                          <p className="text-xs text-gray-400 mt-0.5">{sub.notesCount ?? 0} notes</p>
                                        </div>
                                        <div className="flex items-center gap-1 flex-shrink-0">
                                          <button
                                            onClick={() => quickUploadNote(s.id, sub.id)}
                                            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-semibold transition-colors opacity-0 group-hover:opacity-100"
                                            title="Upload note to this subject"
                                          >
                                            <Upload className="w-3 h-3"/> Upload
                                          </button>
                                          <button
                                            onClick={() => setSubjectModal({ ...sub })}
                                            className="p-1 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-900/30 text-gray-400 hover:text-teal-600 transition-colors"
                                            title="Edit subject"
                                          >
                                            <Edit2 className="w-3.5 h-3.5"/>
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              )}

              {/* ── SUBJECTS TAB ── */}
              {tab === 'subjects' && (
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>{['Name','Slug','Stream','Notes','Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                    {filteredSubjects.length === 0 ? (
                      <tr><td colSpan={5} className="py-12 text-center text-gray-400">No subjects yet — create one above</td></tr>
                    ) : filteredSubjects.map(s => (
                      <tr key={s.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-800 dark:text-white">{s.name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-400">{s.slug}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{s.streamName}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{s.notesCount}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 flex-wrap">
                            {/* Quick: Upload Note to this subject */}
                            <button
                              onClick={() => quickUploadNote(s.streamId, s.id)}
                              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-xs font-semibold transition-colors"
                              title="Upload note to this subject"
                            >
                              <Upload className="w-3.5 h-3.5"/> + Note
                            </button>
                            <button onClick={() => setSubjectModal({ ...s })} className="p-1.5 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-900/30 text-gray-500 hover:text-teal-600 transition-colors" title="Edit"><Edit2 className="w-4 h-4"/></button>
                            <button onClick={() => handleDeleteSubject(s.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-500 hover:text-red-600 transition-colors" title="Delete"><Trash2 className="w-4 h-4"/></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* ── NOTES TAB ── */}
              {tab === 'notes' && (
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700/50">
                    <tr>{['Title','Stream › Subject','Sem/Year','Lang','Status','Views','DLs','Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase whitespace-nowrap">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                    {filteredNotes.length === 0 ? (
                      <tr><td colSpan={8} className="py-12 text-center text-gray-400">No notes yet — upload one above</td></tr>
                    ) : filteredNotes.map(n => (
                      <tr key={n.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {n.thumbnailUrl
                              ? <img src={n.thumbnailUrl} alt="" className="w-10 h-12 object-cover rounded-lg border border-gray-100 dark:border-gray-700 flex-shrink-0"/>
                              : <div className="w-10 h-12 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-lg flex-shrink-0"/>}
                            <span className="font-medium text-gray-800 dark:text-white text-sm line-clamp-2">{n.title}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{n.stream.name} › {n.subject.name}</td>
                        <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">{n.semesterOrYear || '—'}</td>
                        <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400">{n.language}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleToggleNoteStatus(n)}
                            title={n.status === 'published' ? 'Click to unpublish (hide from students)' : 'Click to PUBLISH — make visible to students'}
                            className={`group flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all hover:scale-105 ${
                              n.status === 'published'
                                ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200'
                                : n.status === 'draft'
                                ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-200'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                            }`}
                          >
                            {n.status === 'published' ? <Eye className="w-3 h-3"/> : n.status === 'draft' ? <EyeOff className="w-3 h-3"/> : null}
                            {n.status}
                            {n.status === 'draft' && (
                              <span className="hidden group-hover:inline font-bold ml-0.5">→ Publish?</span>
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{n.viewCount.toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{n.downloadCount.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button onClick={() => handleToggleNoteStatus(n)} title={n.status === 'published' ? 'Unpublish' : 'Publish'}
                              className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 text-gray-500 hover:text-emerald-600 transition-colors">
                              {n.status === 'published' ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                            </button>
                            <button onClick={() => setEditNoteModal(n)} title="Edit metadata"
                              className="p-1.5 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-900/30 text-gray-500 hover:text-teal-600 transition-colors">
                              <Edit2 className="w-4 h-4"/>
                            </button>
                            <button onClick={() => handleDeleteNote(n.id)} title="Delete"
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-500 hover:text-red-600 transition-colors">
                              <Trash2 className="w-4 h-4"/>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      {streamModal !== null && (
        <StreamModal initial={streamModal} onSave={handleSaveStream} onClose={() => setStreamModal(null)}/>
      )}
      {subjectModal !== null && (
        <SubjectModal streams={streams} initial={subjectModal} defaultStreamId={filterStream || streams[0]?.id}
          onSave={handleSaveSubject} onClose={() => setSubjectModal(null)}/>
      )}
      {uploadModal && (
        <UploadModal
          streams={streams}
          defaultStreamId={uploadDefaults.streamId}
          defaultSubjectId={uploadDefaults.subjectId}
          onDone={(note) => { setNotes(prev => [note, ...prev]); setUploadModal(false); setUploadDefaults({}); showToast('Note uploaded ✓'); }}
          onClose={() => { setUploadModal(false); setUploadDefaults({}); }}
        />
      )}
      {editNoteModal && (
        <EditNoteModal note={editNoteModal} subjects={subjects}
          onSave={async (data) => {
            const updated = await notesAdminApi.updateNote(editNoteModal.id, data as any);
            setNotes(prev => prev.map(n => n.id === updated.id ? { ...n, ...updated } : n));
            setEditNoteModal(null); showToast('Note updated ✓');
          }}
          onClose={() => setEditNoteModal(null)}/>
      )}
    </div>
  );
};

// ─── Edit Note Modal (metadata only) ─────────────────────────────────────────
interface EditNoteModalProps {
  note: AdminNote;
  subjects: AdminSubject[];
  onSave: (data: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}
const EditNoteModal: React.FC<EditNoteModalProps> = ({ note, subjects, onSave, onClose }) => {
  const [title, setTitle]         = useState(note.title);
  const [desc, setDesc]           = useState(note.description || '');
  const [subjectId, setSubjectId] = useState(note.subject.id);
  const [semester, setSemester]   = useState(note.semesterOrYear || '');
  const [language, setLanguage]   = useState(note.language);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try { await onSave({ title, description: desc, subjectId, semesterOrYear: semester, language }); }
    catch (err: any) { setError(err?.response?.data?.message || 'Save failed'); setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">Edit Note Metadata</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"><X className="w-5 h-5"/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl">{error}</p>}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} required
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
            <select value={subjectId} onChange={e => setSubjectId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm">
              {subjects.map(s => <option key={s.id} value={s.id}>{s.streamName} › {s.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Semester/Year</label>
              <input value={semester} onChange={e => setSemester(e.target.value)} placeholder="Sem 3"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</label>
              <select value={language} onChange={e => setLanguage(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm">
                {['English','Hindi','Bengali','Marathi','Tamil','Telugu','Kannada','Gujarati','Punjabi','Odia'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none text-sm"/>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">Cancel</button>
            <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin"/> : <Save className="w-4 h-4"/>} Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NotesManagement;
