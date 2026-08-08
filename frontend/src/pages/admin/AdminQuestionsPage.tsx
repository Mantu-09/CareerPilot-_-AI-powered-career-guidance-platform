import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import {
  Upload, Download, Trash2, Edit2, Save, Check,
  AlertCircle, CheckCircle, FileText,
  ArrowLeft, Loader2
} from 'lucide-react';
import papersApi from '../../services/papersApi';

const OPTIONS = ['A', 'B', 'C', 'D'] as const;
const OPTION_COLORS: Record<string, string> = {
  A: 'border-blue-400 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 dark:bg-blue-950/30 dark:text-blue-300',
  B: 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 dark:bg-emerald-950/30 dark:text-emerald-300',
  C: 'border-orange-400 bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 dark:bg-orange-950/30 dark:text-orange-300',
  D: 'border-red-400 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 dark:bg-red-950/30 dark:text-red-300',
};

// ─── Blank question form ──────────────────────────────────────────────────────
const blankQuestion = () => ({
  questionTextEn: '', questionTextHi: '',
  optionAEn: '', optionBEn: '', optionCEn: '', optionDEn: '',
  optionAHi: '', optionBHi: '', optionCHi: '', optionDHi: '',
  correctOption: 'A' as 'A' | 'B' | 'C' | 'D',
  explanationEn: '', explanationHi: '',
  marks: 1, negativeMarks: 0, section: '',
});

// ─── Single Question Form ─────────────────────────────────────────────────────
const QuestionForm: React.FC<{
  paperId: string;
  questionNumber: number;
  onSaved: (q: any) => void;
  initial?: any;
  onCancel?: () => void;
}> = ({ paperId, questionNumber, onSaved, initial, onCancel }) => {
  const [form, setForm] = useState(initial ? { ...initial } : blankQuestion());
  const [saving, setSaving] = useState(false);
  const [showHindi, setShowHindi] = useState(false);

  const setField = (key: string, val: any) => setForm((f: any) => ({ ...f, [key]: val }));

  const handleSave = async (andNext = false) => {
    if (!form.questionTextEn.trim() || !form.optionAEn || !form.optionBEn || !form.optionCEn || !form.optionDEn) {
      alert('Please fill in question text and all English options');
      return;
    }
    setSaving(true);
    try {
      let saved;
      if (initial?.id) {
        saved = await (papersApi as any).adminUpdateQuestion(paperId, initial.id, form);
      } else {
        saved = await (papersApi as any).adminAddQuestion(paperId, { ...form, questionNumber });
      }
      onSaved(saved);
      if (andNext) setForm(blankQuestion());
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to save question');
    }
    setSaving(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-6 space-y-5">
      {/* Question number header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-sm">
            {initial?.questionNumber || questionNumber}
          </div>
          <span className="font-semibold text-gray-700 dark:text-gray-300 text-sm">
            {initial ? 'Edit Question' : 'New Question'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowHindi(!showHindi)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border dark:border-gray-700 transition-all ${showHindi ? 'border-orange-400 bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300' : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400'}`}>
            🇮🇳 Hindi Fields
          </button>
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <span>Marks:</span>
            <input type="number" value={form.marks} onChange={e => setField('marks', Number(e.target.value))}
              className="w-14 px-2 py-1 rounded-lg border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-center text-sm" min="0" />
            <span>Neg:</span>
            <input type="number" value={form.negativeMarks} onChange={e => setField('negativeMarks', Number(e.target.value))}
              step="0.25" className="w-16 px-2 py-1 rounded-lg border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-center text-sm" min="0" />
          </div>
          <input value={form.section} onChange={e => setField('section', e.target.value)}
            placeholder="Section (optional)"
            className="px-3 py-1.5 rounded-lg border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-700 dark:text-gray-300 w-36" />
        </div>
      </div>

      {/* Question Text */}
      <div className="grid grid-cols-1 gap-3" style={{ gridTemplateColumns: showHindi ? '1fr 1fr' : '1fr' }}>
        <div>
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Question (English) *</label>
          <textarea value={form.questionTextEn} onChange={e => setField('questionTextEn', e.target.value)}
            rows={3} placeholder="Enter question text in English..."
            className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>
        {showHindi && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Question (Hindi)</label>
            <textarea value={form.questionTextHi} onChange={e => setField('questionTextHi', e.target.value)}
              rows={3} placeholder="प्रश्न हिंदी में लिखें..."
              className="w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm resize-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
          </div>
        )}
      </div>

      {/* Options */}
      <div className="space-y-3">
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Options *</label>
        {OPTIONS.map(opt => (
          <div key={opt} className="flex items-center gap-3">
            {/* Correct answer selector */}
            <button
              onClick={() => setField('correctOption', opt)}
              className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all ${form.correctOption === opt ? OPTION_COLORS[opt] : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:border-gray-600'}`}
              title={`Mark option ${opt} as correct`}
            >
              {opt}
            </button>
            {form.correctOption === opt && <Check size={14} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />}
            {/* Option text EN */}
            <input
              value={(form as any)[`option${opt}En`]}
              onChange={e => setField(`option${opt}En`, e.target.value)}
              placeholder={`Option ${opt} (English)`}
              className={`flex-1 px-3 py-2.5 rounded-xl border dark:border-gray-700 text-sm ${form.correctOption === opt ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 focus:ring-emerald-500' : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 focus:ring-indigo-500'} text-gray-800 dark:text-gray-100 focus:ring-2 focus:border-transparent`}
            />
            {/* Option text HI */}
            {showHindi && (
              <input
                value={(form as any)[`option${opt}Hi`]}
                onChange={e => setField(`option${opt}Hi`, e.target.value)}
                placeholder={`विकल्प ${opt} (हिंदी)`}
                className="flex-1 px-3 py-2.5 rounded-xl border dark:border-gray-700 border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/10 text-sm text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            )}
          </div>
        ))}
        <p className="text-xs text-gray-400">Click the letter button to mark correct answer</p>
      </div>

      {/* Explanation */}
      <div className={`grid gap-3`} style={{ gridTemplateColumns: showHindi ? '1fr 1fr' : '1fr' }}>
        <div>
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Explanation (English)</label>
          <textarea value={form.explanationEn} onChange={e => setField('explanationEn', e.target.value)}
            rows={2} placeholder="Explain why this is the correct answer..."
            className="w-full px-4 py-2.5 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 text-sm resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
        </div>
        {showHindi && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">Explanation (Hindi)</label>
            <textarea value={form.explanationHi} onChange={e => setField('explanationHi', e.target.value)}
              rows={2} placeholder="हिंदी में व्याख्या..."
              className="w-full px-4 py-2.5 rounded-xl border dark:border-gray-700 border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/10 text-gray-800 dark:text-gray-100 text-sm resize-none focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button onClick={onCancel} className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-all">
            Cancel
          </button>
        )}
        {!initial && (
          <button onClick={() => handleSave(true)} disabled={saving}
            className="px-4 py-2 border dark:border-gray-700 border-indigo-400 text-indigo-600 dark:text-indigo-400 rounded-xl text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 dark:hover:bg-indigo-950/30 transition-all disabled:opacity-60">
            Save & Add Next
          </button>
        )}
        <button onClick={() => handleSave(false)} disabled={saving}
          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all disabled:opacity-60">
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {initial ? 'Update' : 'Save & Finish'}
        </button>
      </div>
    </div>
  );
};

// ─── CSV Bulk Import Tab ──────────────────────────────────────────────────────
const BulkImportTab: React.FC<{ paperId: string; onImported: () => void }> = ({ paperId, onImported }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string[][]>([]);
  const [errors, setErrors] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const TEMPLATE_HEADERS = ['question_number', 'question_text_en', 'question_text_hi', 'option_a_en', 'option_b_en', 'option_c_en', 'option_d_en', 'correct_option', 'explanation_en', 'marks', 'negative_marks', 'section'];

  const downloadTemplate = () => {
    const sampleRow = ['1', 'What is 2+2?', 'दो जमा दो क्या है?', '3', '4', '5', '6', 'B', 'Basic addition: 2+2=4', '1', '0', 'Math'];
    const csv = [TEMPLATE_HEADERS.join(','), sampleRow.join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'questions_template.csv'; a.click();
  };

  const handleFile = (f: File) => {
    setFile(f);
    setErrors([]);
    setSuccess(false);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const rows = text.split('\n').filter(r => r.trim()).map(r => r.split(',').map(c => c.replace(/^"|"$/g, '').trim()));
      setPreview(rows.slice(0, 6)); // header + 5 rows
    };
    reader.readAsText(f);
  };

  const handleImport = async () => {
    if (!file) return;
    setImporting(true);
    setErrors([]);
    try {
      await (papersApi as any).adminBulkImportQuestions(paperId, file);
      setSuccess(true);
      setFile(null);
      setPreview([]);
      onImported();
    } catch (err: any) {
      const errData = err?.response?.data;
      if (errData?.errors) setErrors(errData.errors);
      else setErrors([{ message: errData?.message || 'Import failed' }]);
    }
    setImporting(false);
  };

  return (
    <div className="space-y-6">
      {/* Download template */}
      <div className="flex items-center justify-between p-4 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl border dark:border-gray-700 border-indigo-200 dark:border-indigo-800">
        <div>
          <p className="font-semibold text-indigo-800 dark:text-indigo-300 text-sm">Step 1: Download Template</p>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5">Fill in the CSV template with your questions</p>
        </div>
        <button onClick={downloadTemplate}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all">
          <Download size={14} /> Template CSV
        </button>
      </div>

      {/* Upload zone */}
      <div>
        <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm mb-3">Step 2: Upload Filled CSV</p>
        <div
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-8 text-center cursor-pointer hover:border-indigo-400 transition-colors"
        >
          <Upload size={28} className="mx-auto mb-3 text-gray-400" />
          {file ? (
            <div>
              <p className="font-semibold text-gray-700 dark:text-gray-300">{file.name}</p>
              <p className="text-xs text-gray-400 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
          ) : (
            <p className="text-sm text-gray-600 dark:text-gray-400">Drop your CSV file here or click to browse</p>
          )}
          <input ref={fileRef} type="file" accept=".csv" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        </div>
      </div>

      {/* Preview */}
      {preview.length > 0 && (
        <div>
          <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm mb-3">Preview (first 5 rows)</p>
          <div className="overflow-x-auto rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700">
            <table className="text-xs w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {preview[0]?.map((h, i) => (
                    <th key={i} className="px-3 py-2 text-left font-semibold text-gray-600 dark:text-gray-400 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.slice(1).map((row, ri) => (
                  <tr key={ri} className="border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-3 py-2 text-gray-700 dark:text-gray-300 whitespace-nowrap max-w-xs truncate">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Error display */}
      {errors.length > 0 && (
        <div className="p-4 bg-red-50 dark:bg-red-950/30 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-2xl space-y-2">
          <p className="font-semibold text-red-700 dark:text-red-400 flex items-center gap-2 text-sm">
            <AlertCircle size={16} /> Import Failed — {errors.length} error(s) found
          </p>
          <p className="text-xs text-red-600 dark:text-red-400">Fix all errors and re-upload. No questions were imported.</p>
          <div className="mt-2 max-h-40 overflow-y-auto space-y-1">
            {errors.slice(0, 20).map((err, i) => (
              <p key={i} className="text-xs text-red-600 dark:text-red-400">
                {err.row ? `Row ${err.row}: ` : ''}{err.field ? `[${err.field}] ` : ''}{err.message}
              </p>
            ))}
          </div>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border dark:border-gray-700 border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center gap-3">
          <CheckCircle size={20} className="text-emerald-600 dark:text-emerald-400" />
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">All questions imported successfully!</p>
        </div>
      )}

      <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border dark:border-gray-700 border-amber-200 dark:border-amber-800">
        <p className="text-xs text-amber-700 dark:text-amber-400">
          ⚠️ Strict mode: If <strong>any row</strong> has an error, the entire import will be rejected. No partial imports.
        </p>
      </div>

      {file && (
        <button onClick={handleImport} disabled={importing || errors.length > 0}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-60">
          {importing ? <><Loader2 size={16} className="animate-spin" /> Importing...</> : <><Upload size={16} /> Import Questions</>}
        </button>
      )}
    </div>
  );
};

// ─── Main Questions Page ──────────────────────────────────────────────────────
const AdminQuestionsPage: React.FC = () => {
  const { paperId } = useParams<{ paperId: string }>();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState<any[]>([]);
  const [paper, setPaper] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'add' | 'bulk'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);

  const loadData = async () => {
    if (!paperId) return;
    try {
      const p = await papersApi.getPaper(paperId);
      setPaper(p);
      // Questions come via paper detail
      setQuestions((p as any).questions || []);
    } catch {
      // Questions may need separate fetch
    }
    setLoading(false);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadData(); }, [paperId]);

  const handleSaved = (q: any) => {
    setQuestions(prev => {
      const idx = prev.findIndex(x => x.id === q.id);
      if (idx >= 0) { const next = [...prev]; next[idx] = q; return next; }
      return [...prev, q];
    });
    setEditingId(null);
  };

  const handleDelete = async (qId: string) => {
    if (!paperId || !window.confirm('Delete this question?')) return;
    try {
      await (papersApi as any).adminDeleteQuestion(paperId, qId);
      setQuestions(prev => prev.filter(q => q.id !== qId));
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete');
    }
  };

  const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="animate-spin text-indigo-600 dark:text-indigo-400" size={32} />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start gap-4 mb-8">
        <button onClick={() => navigate('/admin/papers')} className="p-2 rounded-xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800 transition-all mt-1">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Manage Questions</h1>
          {paper && <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate">{paper.title}</p>}
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{questions.length}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Questions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{totalMarks}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Total Marks</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Add / Bulk Import */}
        <div>
          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 mb-6">
            {[{ key: 'add', label: 'Add Questions' }, { key: 'bulk', label: 'Bulk Import CSV' }].map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key as 'add' | 'bulk')}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeTab === t.key ? 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-300'}`}>
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'add' ? (
            <QuestionForm
              paperId={paperId!}
              questionNumber={questions.length + 1}
              onSaved={handleSaved}
            />
          ) : (
            <BulkImportTab paperId={paperId!} onImported={loadData} />
          )}
        </div>

        {/* Right: Question List */}
        <div>
          <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-4">
            Question List ({questions.length})
          </h2>

          {questions.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <FileText size={36} className="mx-auto mb-3 opacity-50" />
              <p>No questions yet. Add your first question.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              {questions.map((q, i) => (
                <div key={q.id}>
                  {editingId === q.id ? (
                    <QuestionForm
                      paperId={paperId!}
                      questionNumber={q.questionNumber}
                      onSaved={handleSaved}
                      initial={q}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 border-gray-200 dark:border-gray-700 p-4 flex items-start gap-3">
                      <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {q.questionNumber || i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800 dark:text-gray-100 truncate">{q.questionTextEn}</p>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${OPTION_COLORS[q.correctOption]}`}>
                            {q.correctOption}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{q.marks} mark{q.marks !== 1 ? 's' : ''}</span>
                          {q.negativeMarks > 0 && <span className="text-xs text-red-500">−{q.negativeMarks}</span>}
                          {q.section && <span className="text-xs text-gray-400">{q.section}</span>}
                        </div>
                      </div>
                      <div className="flex gap-1 flex-shrink-0">
                        <button onClick={() => setEditingId(q.id)}
                          className="w-8 h-8 rounded-lg border dark:border-gray-700 border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-300 dark:text-indigo-400 hover:border-indigo-400 transition-all">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => handleDelete(q.id)}
                          className="w-8 h-8 rounded-lg border dark:border-gray-700 border-gray-200 dark:border-gray-600 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400 hover:border-red-400 transition-all">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminQuestionsPage;
