import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Save, Upload, X, CheckCircle, AlertCircle,
  FileText, Loader2, ArrowLeft, ExternalLink,
  BookOpen, Clock, Award, Target
} from 'lucide-react';
import papersApi from '../../services/papersApi';

const YEARS = Array.from({ length: 15 }, (_, i) => 2024 - i);

const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', color: 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' },
  { value: 'medium', label: 'Medium', color: 'border-amber-400 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' },
  { value: 'hard', label: 'Hard', color: 'border-red-400 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300' },
];

const STREAMS = ['science', 'commerce', 'arts', 'general'];
const CLASS_LEVELS = ['10', '11', '12'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const COURSES = ['B.Tech', 'BCA', 'MBA', 'MCA', 'B.Sc', 'B.Com', 'BA', 'B.Ed', 'LLB', 'Other'];

// PDF Upload component
const PdfUploader: React.FC<{
  label: string;
  required?: boolean;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
}> = ({ label, required, value, onChange, hint }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file) return;
    if (!file.type.includes('pdf') && !file.type.includes('image')) {
      setError('Please upload a PDF or image file');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const url = await (papersApi as any).adminUploadPdf(file, (p: number) => setProgress(p));
      onChange(url);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Upload failed');
    }
    setUploading(false);
    setProgress(0);
  };

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {hint && <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{hint}</p>}

      {value ? (
        <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-950/30 border dark:border-gray-700 border-emerald-200 dark:border-emerald-800 rounded-xl">
          <FileText size={18} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300 truncate">File uploaded</p>
            <a href={value} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-500 hover:underline flex items-center gap-1">
              <ExternalLink size={10} /> Preview
            </a>
          </div>
          <button onClick={() => onChange('')} className="text-emerald-400 hover:text-red-500 transition-colors">
            <X size={16} />
          </button>
        </div>
      ) : (
        <div
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-indigo-400 transition-colors cursor-pointer"
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={24} className="mx-auto mb-2 text-gray-400" />
          {uploading ? (
            <div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mx-auto max-w-32 mb-2">
                <div className="h-full bg-indigo-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Uploading... {progress}%</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Drop file here or click to browse</p>
              <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG up to 50MB</p>
            </>
          )}
          <input ref={fileRef} type="file" accept=".pdf,image/*" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        </div>
      )}
      {error && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={12} />{error}</p>}
    </div>
  );
};

// ─── Toggle Switch ────────────────────────────────────────────────────────────
const Toggle: React.FC<{ value: boolean; onChange: (v: boolean) => void; label: string; hint?: string }> = ({ value, onChange, label, hint }) => (
  <div className="flex items-start justify-between gap-4">
    <div>
      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</p>
      {hint && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{hint}</p>}
    </div>
    <button onClick={() => onChange(!value)} className={`w-12 h-6 rounded-full relative transition-all flex-shrink-0 ${value ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}>
      <div className={`absolute top-1 w-4 h-4 bg-white dark:bg-gray-800 rounded-full shadow transition-all ${value ? 'left-7' : 'left-1'}`} />
    </button>
  </div>
);

// ─── Admin Paper Form ─────────────────────────────────────────────────────────
const AdminPaperFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isEdit = !!id;
  const presetCategorySlug = searchParams.get('category') || '';

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [savedPaperId, setSavedPaperId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<any[]>([]);
  const [examTypes, setExamTypes] = useState<any[]>([]);
  const [boards, setBoards] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);

  const [form, setForm] = useState({
    title: '',
    categoryId: '',
    categorySlug: '',
    examTypeId: '',
    boardId: '',
    subjectId: '',
    year: 2024,
    classLevel: '',
    stream: '',
    semester: '',
    course: '',
    examSession: '',
    language: 'en',
    difficulty: 'medium',
    totalMarks: '',
    durationMinutes: '',
    languageEnUrl: '',
    languageHiUrl: '',
    hasSolution: false,
    solutionEnUrl: '',
    solutionHiUrl: '',
    hasDigitalExam: false,
    isActive: true,
    description: '',
    tags: '',
  });

  const setField = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    Promise.all([
      papersApi.getCategories(),
      papersApi.getBoards(),
      papersApi.getSubjects(),
    ]).then(([c, b, s]) => {
      setCategories(c);
      setBoards(b);
      setSubjects(s);
      // Pre-select category from URL ?category=slug
      if (presetCategorySlug && !isEdit) {
        const found = c.find((cat: any) => cat.slug === presetCategorySlug);
        if (found) setField('categoryId', found.id);
      }
    });
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (form.categoryId) {
      papersApi.getExamTypes(categories.find(c => c.id === form.categoryId)?.slug).then(setExamTypes);
    }
  }, [form.categoryId]);

  const getSelectedCategory = () => categories.find(c => c.id === form.categoryId)?.slug || '';

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.categoryId) errs.categoryId = 'Category is required';
    if (!form.year) errs.year = 'Year is required';
    if (!form.languageEnUrl) errs.languageEnUrl = 'English PDF is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload: any = {
        ...form,
        year: Number(form.year),
        totalMarks: form.totalMarks ? Number(form.totalMarks) : undefined,
        durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : undefined,
        semester: form.semester ? Number(form.semester) : undefined,
        fileUrl: form.languageEnUrl,
      };
      let paper: any;
      if (isEdit) {
        paper = await (papersApi as any).adminUpdatePaper(id!, payload);
      } else {
        paper = await (papersApi as any).adminCreatePaper(payload);
      }
      setSavedPaperId(paper.id);
      setSuccess(true);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to save paper');
    }
    setSaving(false);
  };

  const catSlug = getSelectedCategory();

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/admin/papers')} className="p-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            {isEdit ? 'Edit Paper' : 'Add New Paper'}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Fill in the details to {isEdit ? 'update' : 'publish'} this paper</p>
        </div>
      </div>

      {/* Success State */}
      <AnimatePresence>
        {success && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-5 bg-emerald-50 dark:bg-emerald-950/30 border dark:border-gray-700 border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle size={24} className="text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="font-semibold text-emerald-800 dark:text-emerald-300">Paper {isEdit ? 'updated' : 'created'} successfully!</p>
                {form.hasDigitalExam && <p className="text-sm text-emerald-600 dark:text-emerald-400">Don't forget to add MCQ questions for the practice exam.</p>}
              </div>
            </div>
            <div className="flex gap-2">
              {form.hasDigitalExam && savedPaperId && (
                <button onClick={() => navigate(`/admin/papers/${savedPaperId}/questions`)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5">
                  <BookOpen size={14} /> Manage Questions →
                </button>
              )}
              <button onClick={() => navigate('/admin/papers')} className="px-4 py-2 border dark:border-gray-700 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 rounded-xl text-sm font-medium">
                Back to List
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        {/* Basic Info */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-5 flex items-center gap-2">
            <FileText size={16} className="text-indigo-600 dark:text-indigo-400" /> Basic Information
          </h2>
          <div className="space-y-5">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Paper Title <span className="text-red-500">*</span>
              </label>
              <input
                value={form.title}
                onChange={e => setField('title', e.target.value)}
                placeholder="e.g. CBSE Class 12 Physics Previous Year Paper 2023"
                className={`w-full px-4 py-3 rounded-xl border dark:border-gray-700 ${errors.title ? 'border-red-400' : 'border-gray-200 dark:border-gray-600'} bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
              />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Category <span className="text-red-500">*</span>
                </label>
                <select value={form.categoryId} onChange={e => setField('categoryId', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border dark:border-gray-700 ${errors.categoryId ? 'border-red-400' : 'border-gray-200 dark:border-gray-600'} bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500`}>
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {errors.categoryId && <p className="text-xs text-red-500 mt-1">{errors.categoryId}</p>}
              </div>

              {/* Year */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Year <span className="text-red-500">*</span>
                </label>
                <select value={form.year} onChange={e => setField('year', Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500">
                  {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            {/* Category-specific fields */}
            {catSlug === 'school' && (
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Class Level</label>
                  <div className="flex gap-2">
                    {CLASS_LEVELS.map(cls => (
                      <button key={cls} onClick={() => setField('classLevel', form.classLevel === cls ? '' : cls)}
                        className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${form.classLevel === cls ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 dark:bg-indigo-950/30 dark:text-indigo-300' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400'}`}>
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Board</label>
                  <select value={form.boardId} onChange={e => setField('boardId', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100">
                    <option value="">Select Board</option>
                    {boards.map(b => <option key={b.id} value={b.id}>{b.shortName}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Stream</label>
                  <select value={form.stream} onChange={e => setField('stream', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-800 dark:text-gray-100">
                    <option value="">Select Stream</option>
                    {STREAMS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
              </div>
            )}

            {catSlug === 'college' && (
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Course</label>
                  <select value={form.course} onChange={e => setField('course', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm">
                    <option value="">Select Course</option>
                    {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Semester</label>
                  <div className="flex gap-1 flex-wrap">
                    {SEMESTERS.map(s => (
                      <button key={s} onClick={() => setField('semester', form.semester === String(s) ? '' : String(s))}
                        className={`w-9 h-9 rounded-lg border-2 text-sm font-medium transition-all ${form.semester === String(s) ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {catSlug === 'competitive' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Exam Type</label>
                  <select value={form.examTypeId} onChange={e => setField('examTypeId', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm">
                    <option value="">Select Exam</option>
                    {examTypes.map(et => <option key={et.id} value={et.id}>{et.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Session / Shift</label>
                  <select value={form.examSession} onChange={e => setField('examSession', e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm">
                    <option value="">Select Session</option>
                    {['Shift 1', 'Shift 2', 'Morning', 'Evening', 'N/A'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* Subject + Difficulty + Marks + Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Subject</label>
                <select value={form.subjectId} onChange={e => setField('subjectId', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100">
                  <option value="">Select Subject</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Difficulty</label>
                <div className="flex gap-2">
                  {DIFFICULTIES.map(d => (
                    <button key={d.value} onClick={() => setField('difficulty', d.value)}
                      className={`flex-1 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all ${form.difficulty === d.value ? d.color : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400'}`}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  <Award size={14} className="inline mr-1" />Total Marks
                </label>
                <input type="number" value={form.totalMarks} onChange={e => setField('totalMarks', e.target.value)}
                  placeholder="e.g. 100" className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  <Clock size={14} className="inline mr-1" />Duration (minutes)
                </label>
                <input type="number" value={form.durationMinutes} onChange={e => setField('durationMinutes', e.target.value)}
                  placeholder="e.g. 180" className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
          </div>
        </section>

        {/* PDF Upload */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-5 flex items-center gap-2">
            <Upload size={16} className="text-indigo-600 dark:text-indigo-400" /> Paper Files
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <PdfUploader
              label="English PDF"
              required
              value={form.languageEnUrl}
              onChange={url => setField('languageEnUrl', url)}
              hint="Main paper in English"
            />
            {errors.languageEnUrl && <p className="text-xs text-red-500 -mt-4 md:col-span-2">{errors.languageEnUrl}</p>}
            <PdfUploader
              label="Hindi PDF"
              value={form.languageHiUrl}
              onChange={url => setField('languageHiUrl', url)}
              hint="Paper in Hindi (optional)"
            />
          </div>
        </section>

        {/* Solutions */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
              <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-400" /> Solutions
            </h2>
            <Toggle value={form.hasSolution} onChange={v => setField('hasSolution', v)} label="" />
          </div>
          {form.hasSolution && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <PdfUploader label="Solution PDF (English)" value={form.solutionEnUrl} onChange={url => setField('solutionEnUrl', url)} />
              <PdfUploader label="Solution PDF (Hindi)" value={form.solutionHiUrl} onChange={url => setField('solutionHiUrl', url)} />
            </div>
          )}
        </section>

        {/* Practice Exam Settings */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-5 flex items-center gap-2">
            <Target size={16} className="text-violet-600 dark:text-violet-400" /> Practice Exam
          </h2>
          <Toggle
            value={form.hasDigitalExam}
            onChange={v => setField('hasDigitalExam', v)}
            label="Enable Digital Practice Exam"
            hint="Students can take this paper as an interactive MCQ exam with timer and scoring"
          />
          {form.hasDigitalExam && (
            <div className="mt-4 p-4 bg-violet-50 dark:bg-violet-950/30 rounded-xl">
              <p className="text-sm text-violet-700 dark:text-violet-400 flex items-center gap-2">
                <BookOpen size={14} /> After saving, go to "Manage Questions" to add MCQ questions for this exam.
              </p>
            </div>
          )}
        </section>

        {/* Status */}
        <section className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6">
          <Toggle
            value={form.isActive}
            onChange={v => setField('isActive', v)}
            label="Published"
            hint="When enabled, this paper is visible to students"
          />
        </section>

        {/* Save Button */}
        <div className="flex justify-end gap-4 pb-8">
          <button onClick={() => navigate('/admin/papers')}
            className="px-6 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center gap-2 transition-all disabled:opacity-60">
            {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><Save size={16} /> {isEdit ? 'Update Paper' : 'Create Paper'}</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminPaperFormPage;
