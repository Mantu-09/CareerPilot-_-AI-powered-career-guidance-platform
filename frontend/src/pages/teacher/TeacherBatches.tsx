import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Search, ArrowLeft, Edit2, Trash2, X, Users, IndianRupee,
  Calendar, BookOpen, ChevronRight, AlertCircle,
  CheckCircle, TrendingUp, UserPlus, Phone, Mail,
  Hash, CreditCard, Eye
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/apiBaseUrl';

const TEACHER_SERVICE = process.env.REACT_APP_TEACHER_API_URL
  ? process.env.REACT_APP_TEACHER_API_URL.replace(/\/api\/v1\/teachers\/?$/, '')
  : API_BASE_URL;

// ────────── Types ──────────
interface FeeSummary {
  totalFee: number;
  paidFee: number;
  remainingFee: number;
  overdueCount?: number;
  paidCount?: number;
  partialCount?: number;
  pendingCount?: number;
}

interface Batch {
  id: string;
  teacherId: string;
  batchName: string;
  year: number;
  subject?: string;
  description?: string;
  maxStudents?: number;
  status: string;
  studentCount?: number;
  activeStudentCount?: number;
  feeSummary?: FeeSummary;
  createdAt: string;
  updatedAt: string;
}

interface BatchStudent {
  id: string;
  batchId: string;
  teacherId: string;
  studentName: string;
  studentEmail?: string;
  studentPhone?: string;
  parentName?: string;
  parentPhone?: string;
  rollNumber?: string;
  totalFee: number;
  paidFee: number;
  remainingFee: number;
  paymentStatus: string;
  status: string;
  joinedDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface BatchStats {
  totalBatches: number;
  activeBatches: number;
  totalStudents: number;
  activeStudents: number;
  totalFee: number;
  paidFee: number;
  remainingFee: number;
  overdueStudents: number;
  collectionRate: number;
}

// ────────── Helpers ──────────
const formatCurrency = (val: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const paymentBadge = (s: string) => {
  const map: Record<string, string> = {
    paid: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
    partial: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300',
    pending: 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300',
    overdue: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300',
  };
  return map[s] || 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300';
};

const statusBadge = (s: string) => {
  const map: Record<string, string> = {
    active: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300',
    completed: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
    archived: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300',
    dropped: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300',
  };
  return map[s] || 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300';
};

// ════════════════════════════════════════════════════════════
// Component
// ════════════════════════════════════════════════════════════
const TeacherBatches: React.FC = () => {
  const { user, token } = useAuth();
  const teacherId = user?.id;

  // ── State ──
  const [batches, setBatches] = useState<Batch[]>([]);
  const [stats, setStats] = useState<BatchStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Batch CRUD modals
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [batchForm, setBatchForm] = useState({ batchName: '', year: new Date().getFullYear(), subject: '', description: '', maxStudents: '' });
  const [savingBatch, setSavingBatch] = useState(false);

  // Selected batch (detail view)
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [batchStudents, setBatchStudents] = useState<BatchStudent[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Student CRUD modals
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<BatchStudent | null>(null);
  const [studentForm, setStudentForm] = useState({
    studentName: '', studentEmail: '', studentPhone: '', parentName: '',
    parentPhone: '', rollNumber: '', totalFee: '', paidFee: '', notes: '',
  });
  const [savingStudent, setSavingStudent] = useState(false);

  // Fee payment modal
  const [showFeeModal, setShowFeeModal] = useState(false);
  const [feeStudent, setFeeStudent] = useState<BatchStudent | null>(null);
  const [feeAmount, setFeeAmount] = useState('');
  const [recordingFee, setRecordingFee] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'batch' | 'student'; id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // View student detail
  const [viewStudent, setViewStudent] = useState<BatchStudent | null>(null);

  // Search / filter
  const [searchQuery, setSearchQuery] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');

  // ── API helper ──
  const api = useCallback(async (path: string, opts: RequestInit = {}) => {
    const res = await fetch(`${TEACHER_SERVICE}/api/v1/teacher-portal/${teacherId}${path}`, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opts.headers,
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Request failed');
    return json;
  }, [teacherId, token]);

  // ── Fetch batches ──
  const fetchBatches = useCallback(async () => {
    if (!teacherId) return;
    setLoading(true);
    setError('');
    try {
      const [batchRes, statsRes] = await Promise.all([
        api('/batches'),
        api('/batches/stats'),
      ]);
      setBatches(batchRes.data || []);
      setStats(statsRes.data || null);
    } catch (err: any) {
      setError(err.message || 'Failed to load batches');
    } finally {
      setLoading(false);
    }
  }, [teacherId, api]);

  useEffect(() => { fetchBatches(); }, [fetchBatches]);

  // ── Fetch students for a batch ──
  const fetchBatchStudents = useCallback(async (batchId: string) => {
    setLoadingStudents(true);
    try {
      const res = await api(`/batches/${batchId}/students`);
      setBatchStudents(res.data || []);
    } catch { setBatchStudents([]); }
    finally { setLoadingStudents(false); }
  }, [api]);

  // ── Open batch detail ──
  const openBatch = async (batch: Batch) => {
    setSelectedBatch(batch);
    setStudentSearch('');
    setPaymentFilter('all');
    await fetchBatchStudents(batch.id);
  };

  // ── BATCH CRUD ──
  const openBatchModal = (batch?: Batch) => {
    if (batch) {
      setEditingBatch(batch);
      setBatchForm({
        batchName: batch.batchName, year: batch.year,
        subject: batch.subject || '', description: batch.description || '',
        maxStudents: batch.maxStudents ? String(batch.maxStudents) : '',
      });
    } else {
      setEditingBatch(null);
      setBatchForm({ batchName: '', year: new Date().getFullYear(), subject: '', description: '', maxStudents: '' });
    }
    setShowBatchModal(true);
  };

  const saveBatch = async () => {
    if (!batchForm.batchName.trim() || !batchForm.year) return;
    setSavingBatch(true);
    try {
      if (editingBatch) {
        await api(`/batches/${editingBatch.id}`, { method: 'PUT', body: JSON.stringify(batchForm) });
      } else {
        await api('/batches', { method: 'POST', body: JSON.stringify(batchForm) });
      }
      setShowBatchModal(false);
      await fetchBatches();
    } catch (err: any) {
      alert(err.message || 'Failed to save batch');
    } finally { setSavingBatch(false); }
  };

  // ── STUDENT CRUD ──
  const openStudentModal = (student?: BatchStudent) => {
    if (student) {
      setEditingStudent(student);
      setStudentForm({
        studentName: student.studentName, studentEmail: student.studentEmail || '',
        studentPhone: student.studentPhone || '', parentName: student.parentName || '',
        parentPhone: student.parentPhone || '', rollNumber: student.rollNumber || '',
        totalFee: String(student.totalFee || 0), paidFee: String(student.paidFee || 0),
        notes: student.notes || '',
      });
    } else {
      setEditingStudent(null);
      setStudentForm({
        studentName: '', studentEmail: '', studentPhone: '', parentName: '',
        parentPhone: '', rollNumber: '', totalFee: '', paidFee: '', notes: '',
      });
    }
    setShowStudentModal(true);
  };

  const saveStudent = async () => {
    if (!studentForm.studentName.trim() || !selectedBatch) return;
    setSavingStudent(true);
    try {
      const body = {
        ...studentForm,
        totalFee: Number(studentForm.totalFee) || 0,
        paidFee: Number(studentForm.paidFee) || 0,
      };
      if (editingStudent) {
        await api(`/batches/${selectedBatch.id}/students/${editingStudent.id}`, { method: 'PUT', body: JSON.stringify(body) });
      } else {
        await api(`/batches/${selectedBatch.id}/students`, { method: 'POST', body: JSON.stringify(body) });
      }
      setShowStudentModal(false);
      await fetchBatchStudents(selectedBatch.id);
      await fetchBatches(); // refresh summary counts
    } catch (err: any) {
      alert(err.message || 'Failed to save student');
    } finally { setSavingStudent(false); }
  };

  // ── FEE PAYMENT ──
  const openFeeModal = (student: BatchStudent) => {
    setFeeStudent(student);
    setFeeAmount('');
    setShowFeeModal(true);
  };

  const recordPayment = async () => {
    if (!feeStudent || !selectedBatch || !feeAmount || Number(feeAmount) <= 0) return;
    setRecordingFee(true);
    try {
      await api(`/batches/${selectedBatch.id}/students/${feeStudent.id}/fee`, {
        method: 'PATCH', body: JSON.stringify({ amount: Number(feeAmount) }),
      });
      setShowFeeModal(false);
      await fetchBatchStudents(selectedBatch.id);
      await fetchBatches();
    } catch (err: any) {
      alert(err.message || 'Failed to record payment');
    } finally { setRecordingFee(false); }
  };

  // ── DELETE ──
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === 'batch') {
        await api(`/batches/${deleteTarget.id}`, { method: 'DELETE' });
        setSelectedBatch(null);
        await fetchBatches();
      } else if (selectedBatch) {
        await api(`/batches/${selectedBatch.id}/students/${deleteTarget.id}`, { method: 'DELETE' });
        await fetchBatchStudents(selectedBatch.id);
        await fetchBatches();
      }
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.message || 'Delete failed');
    } finally { setDeleting(false); }
  };

  // ── Filtered data ──
  const filteredBatches = batches.filter(b =>
    b.batchName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.subject || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredStudents = batchStudents.filter(s => {
    const matchSearch = s.studentName.toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.rollNumber || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.studentEmail || '').toLowerCase().includes(studentSearch.toLowerCase());
    const matchPayment = paymentFilter === 'all' || s.paymentStatus === paymentFilter;
    return matchSearch && matchPayment;
  });

  // ════════════════ RENDER ════════════════
  // If inside batch detail view
  if (selectedBatch) {
    const batchFee = batchStudents.reduce((s, st) => ({
      total: s.total + Number(st.totalFee || 0),
      paid: s.paid + Number(st.paidFee || 0),
      remaining: s.remaining + Number(st.remainingFee || 0),
    }), { total: 0, paid: 0, remaining: 0 });
    const paidPct = batchFee.total > 0 ? Math.round((batchFee.paid / batchFee.total) * 100) : 0;

    return (
      <div className="space-y-6">
        {/* Back + Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setSelectedBatch(null)} title="Back to batches"
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors">
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{selectedBatch.batchName}</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {selectedBatch.year}{selectedBatch.subject ? ` · ${selectedBatch.subject}` : ''}
                {' · '}<span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge(selectedBatch.status)}`}>{selectedBatch.status}</span>
              </p>
            </div>
          </div>
          <button onClick={() => openStudentModal()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
            <UserPlus size={18} /> Add Student
          </button>
        </div>

        {/* Fee Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg"><Users className="w-5 h-5 text-blue-600 dark:text-blue-400" /></div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Students</p>
                <p className="text-xl font-bold text-gray-800 dark:text-gray-100">{batchStudents.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-lg"><IndianRupee className="w-5 h-5 text-green-600 dark:text-green-400" /></div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Fee</p>
                <p className="text-xl font-bold text-gray-800 dark:text-gray-100">{formatCurrency(batchFee.total)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg"><CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /></div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Collected</p>
                <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">{formatCurrency(batchFee.paid)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-50 dark:bg-red-900/30 rounded-lg"><AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" /></div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Remaining</p>
                <p className="text-xl font-bold text-red-700 dark:text-red-300">{formatCurrency(batchFee.remaining)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Collection Progress */}
        {batchFee.total > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Fee Collection Progress</span>
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{paidPct}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div className={`h-3 rounded-full transition-all duration-500 ${paidPct >= 80 ? 'bg-green-500' : paidPct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                style={{ width: `${paidPct}%` }} />
            </div>
          </div>
        )}

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400 w-4 h-4" />
            <input type="text" placeholder="Search students..."
              value={studentSearch} onChange={e => setStudentSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
          </div>
          <select value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)} title="Filter by payment status"
            className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500">
            <option value="all">All Payments</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        {/* Students Table */}
        {loadingStudents ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">Loading students...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-12 text-center">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-1">No students yet</h3>
            <p className="text-gray-400 mb-4">Add students to this batch to manage their fees</p>
            <button onClick={() => openStudentModal()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
              <UserPlus size={16} /> Add First Student
            </button>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Roll #</th>
                    <th className="px-4 py-3">Total Fee</th>
                    <th className="px-4 py-3">Paid</th>
                    <th className="px-4 py-3">Remaining</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filteredStudents.map(s => (
                    <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-gray-800 dark:text-gray-100">{s.studentName}</p>
                          {s.studentPhone && <p className="text-xs text-gray-400">{s.studentPhone}</p>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{s.rollNumber || '—'}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-gray-100">{formatCurrency(Number(s.totalFee))}</td>
                      <td className="px-4 py-3 text-sm font-medium text-green-700 dark:text-green-300">{formatCurrency(Number(s.paidFee))}</td>
                      <td className="px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400">{formatCurrency(Number(s.remainingFee))}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${paymentBadge(s.paymentStatus)}`}>
                          {s.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusBadge(s.status)}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openFeeModal(s)} title="Record Payment"
                            className="p-1.5 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/30 dark:bg-green-900/30 text-green-600 dark:text-green-400 transition-colors">
                            <CreditCard size={16} />
                          </button>
                          <button onClick={() => setViewStudent(s)} title="View Details"
                            className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 transition-colors">
                            <Eye size={16} />
                          </button>
                          <button onClick={() => openStudentModal(s)} title="Edit"
                            className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 transition-colors">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => setDeleteTarget({ type: 'student', id: s.id, name: s.studentName })} title="Delete"
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 text-red-600 dark:text-red-400 transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Modals (rendered at end) ── */}
        {renderStudentModal()}
        {renderFeeModal()}
        {renderViewStudentModal()}
        {renderDeleteConfirm()}
      </div>
    );
  }

  // ════════════════ BATCH LIST VIEW ════════════════
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Batches</h1>
          <p className="text-gray-500 dark:text-gray-400">Create and manage your student batches & track fees</p>
        </div>
        <button onClick={() => openBatchModal()}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
          <Plus size={18} /> Create Batch
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg"><BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /></div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Batches</p>
                <p className="text-lg font-bold text-gray-800 dark:text-gray-100">{stats.totalBatches}</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg"><Users className="w-5 h-5 text-blue-600 dark:text-blue-400" /></div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Students</p>
                <p className="text-lg font-bold text-gray-800 dark:text-gray-100">{stats.totalStudents}</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-lg"><IndianRupee className="w-5 h-5 text-green-600 dark:text-green-400" /></div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Fee</p>
                <p className="text-lg font-bold text-gray-800 dark:text-gray-100">{formatCurrency(stats.totalFee)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg"><TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /></div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Collected</p>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{formatCurrency(stats.paidFee)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-50 dark:bg-red-900/30 rounded-lg"><AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" /></div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Remaining</p>
                <p className="text-lg font-bold text-red-700 dark:text-red-300">{formatCurrency(stats.remainingFee)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collection Rate Bar */}
      {stats && stats.totalFee > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Fee Collection</span>
            <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{stats.collectionRate}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div className={`h-3 rounded-full transition-all duration-500 ${stats.collectionRate >= 80 ? 'bg-green-500' : stats.collectionRate >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${stats.collectionRate}%` }} />
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 dark:text-gray-400 w-4 h-4" />
        <input type="text" placeholder="Search batches..."
          value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
      </div>

      {/* Batch cards */}
      {loading ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">Loading batches...</div>
      ) : error ? (
        <div className="text-center py-16 text-red-500">{error}</div>
      ) : filteredBatches.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm p-16 text-center">
          <BookOpen className="w-14 h-14 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">No batches yet</h3>
          <p className="text-gray-400 mb-6">Create your first batch to start managing students and tracking fees</p>
          <button onClick={() => openBatchModal()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium">
            <Plus size={18} /> Create First Batch
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredBatches.map(batch => {
            const fs = batch.feeSummary;
            const pct = fs && fs.totalFee > 0 ? Math.round((fs.paidFee / fs.totalFee) * 100) : 0;
            return (
              <div key={batch.id}
                className="bg-white dark:bg-gray-800 rounded-xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden"
                onClick={() => openBatch(batch)}>
                {/* Card header */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 truncate">{batch.batchName}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-gray-500 dark:text-gray-400"><Calendar className="w-3.5 h-3.5 inline mr-1" />{batch.year}</span>
                        {batch.subject && <span className="text-sm text-gray-500 dark:text-gray-400">· {batch.subject}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-2" onClick={e => e.stopPropagation()}>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusBadge(batch.status)}`}>
                        {batch.status}
                      </span>
                      <button onClick={() => openBatchModal(batch)} title="Edit batch"
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:text-gray-300">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => setDeleteTarget({ type: 'batch', id: batch.id, name: batch.batchName })} title="Delete batch"
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-300 dark:text-red-400">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  {batch.description && (
                    <p className="text-sm text-gray-400 dark:text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{batch.description}</p>
                  )}

                  {/* Stats row */}
                  <div className="flex items-center gap-4 text-sm mb-3">
                    <span className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                      <Users className="w-4 h-4" /> {batch.studentCount || 0} students
                    </span>
                    {fs && fs.overdueCount ? (
                      <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                        <AlertCircle className="w-4 h-4" /> {fs.overdueCount} overdue
                      </span>
                    ) : null}
                  </div>

                  {/* Fee bar */}
                  {fs && fs.totalFee > 0 && (
                    <div>
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                        <span>Collected: {formatCurrency(fs.paidFee)}</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className={`h-2 rounded-full ${pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 mt-1">
                        <span>Total: {formatCurrency(fs.totalFee)}</span>
                        <span>Due: {formatCurrency(fs.remainingFee)}</span>
                      </div>
                    </div>
                  )}
                </div>
                {/* Footer */}
                <div className="px-5 py-3 bg-gray-50 dark:bg-gray-900 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
                  <span className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400">Click to manage students</span>
                  <ChevronRight className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-400" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      {renderBatchModal()}
      {renderDeleteConfirm()}
    </div>
  );

  // ════════════════ MODALS ════════════════

  function renderBatchModal() {
    if (!showBatchModal) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowBatchModal(false)}>
        <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              {editingBatch ? 'Edit Batch' : 'Create New Batch'}
            </h2>
            <button onClick={() => setShowBatchModal(false)} title="Close" className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
              <X size={18} />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Batch Name *</label>
              <input type="text" placeholder="e.g. Class 10 Maths Morning"
                value={batchForm.batchName} onChange={e => setBatchForm({ ...batchForm, batchName: e.target.value })}
                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year *</label>
                <input type="number" placeholder="2026"
                  value={batchForm.year} onChange={e => setBatchForm({ ...batchForm, year: Number(e.target.value) })}
                  className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                <input type="text" placeholder="e.g. Mathematics"
                  value={batchForm.subject} onChange={e => setBatchForm({ ...batchForm, subject: e.target.value })}
                  className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea rows={2} placeholder="Optional description..."
                value={batchForm.description} onChange={e => setBatchForm({ ...batchForm, description: e.target.value })}
                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Students</label>
              <input type="number" placeholder="Optional"
                value={batchForm.maxStudents} onChange={e => setBatchForm({ ...batchForm, maxStudents: e.target.value })}
                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
            </div>
            {editingBatch && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select value={editingBatch.status} title="Batch status"
                  onChange={e => {
                    setEditingBatch({ ...editingBatch, status: e.target.value });
                    setBatchForm({ ...batchForm });
                  }}
                  className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500">
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 p-6 border-t dark:border-gray-700 border-gray-100">
            <button onClick={() => setShowBatchModal(false)}
              className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button onClick={saveBatch} disabled={savingBatch || !batchForm.batchName.trim()}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
              {savingBatch ? 'Saving...' : editingBatch ? 'Update Batch' : 'Create Batch'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderStudentModal() {
    if (!showStudentModal) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowStudentModal(false)}>
        <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              {editingStudent ? 'Edit Student' : 'Add Student'}
            </h2>
            <button onClick={() => setShowStudentModal(false)} title="Close" className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
              <X size={18} />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Student Name *</label>
              <input type="text" placeholder="Full name"
                value={studentForm.studentName} onChange={e => setStudentForm({ ...studentForm, studentName: e.target.value })}
                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Roll Number</label>
                <input type="text" placeholder="e.g. 01"
                  value={studentForm.rollNumber} onChange={e => setStudentForm({ ...studentForm, rollNumber: e.target.value })}
                  className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                <input type="tel" placeholder="Student phone"
                  value={studentForm.studentPhone} onChange={e => setStudentForm({ ...studentForm, studentPhone: e.target.value })}
                  className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input type="email" placeholder="Student email"
                value={studentForm.studentEmail} onChange={e => setStudentForm({ ...studentForm, studentEmail: e.target.value })}
                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Parent Name</label>
                <input type="text" placeholder="Parent/Guardian"
                  value={studentForm.parentName} onChange={e => setStudentForm({ ...studentForm, parentName: e.target.value })}
                  className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Parent Phone</label>
                <input type="tel" placeholder="Parent phone"
                  value={studentForm.parentPhone} onChange={e => setStudentForm({ ...studentForm, parentPhone: e.target.value })}
                  className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
              </div>
            </div>

            {/* Fee Section */}
            <div className="border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 pt-4">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                <IndianRupee className="w-4 h-4" /> Fee Details
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Total Fee (₹) *</label>
                  <input type="number" placeholder="0"
                    value={studentForm.totalFee} onChange={e => setStudentForm({ ...studentForm, totalFee: e.target.value })}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Paid Fee (₹)</label>
                  <input type="number" placeholder="0"
                    value={studentForm.paidFee} onChange={e => setStudentForm({ ...studentForm, paidFee: e.target.value })}
                    className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                </div>
              </div>
              {Number(studentForm.totalFee) > 0 && (
                <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-900 rounded-lg text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Remaining: </span>
                  <span className="font-semibold text-red-600 dark:text-red-400">
                    {formatCurrency(Math.max(0, Number(studentForm.totalFee) - Number(studentForm.paidFee || 0)))}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</label>
              <textarea rows={2} placeholder="Any additional notes..."
                value={studentForm.notes} onChange={e => setStudentForm({ ...studentForm, notes: e.target.value })}
                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none" />
            </div>
          </div>
          <div className="flex justify-end gap-3 p-6 border-t dark:border-gray-700 border-gray-100 sticky bottom-0 bg-white dark:bg-gray-800">
            <button onClick={() => setShowStudentModal(false)}
              className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">Cancel</button>
            <button onClick={saveStudent} disabled={savingStudent || !studentForm.studentName.trim()}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
              {savingStudent ? 'Saving...' : editingStudent ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderFeeModal() {
    if (!showFeeModal || !feeStudent) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowFeeModal(false)}>
        <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Record Payment</h2>
            <button onClick={() => setShowFeeModal(false)} title="Close" className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
              <X size={18} />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
              <p className="font-medium text-gray-800 dark:text-gray-100">{feeStudent.studentName}</p>
              <div className="grid grid-cols-3 gap-3 mt-3 text-center">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-100">{formatCurrency(Number(feeStudent.totalFee))}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Paid</p>
                  <p className="text-sm font-bold text-green-700 dark:text-green-300">{formatCurrency(Number(feeStudent.paidFee))}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Remaining</p>
                  <p className="text-sm font-bold text-red-600 dark:text-red-400">{formatCurrency(Number(feeStudent.remainingFee))}</p>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Amount (₹)</label>
              <input type="number" placeholder="Enter amount"
                value={feeAmount} onChange={e => setFeeAmount(e.target.value)}
                min="1" max={Number(feeStudent.remainingFee)}
                className="w-full px-3 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg" />
            </div>
            {Number(feeAmount) > 0 && (
              <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-lg text-sm">
                <p className="text-green-700 dark:text-green-300">
                  After payment: Remaining = <strong>{formatCurrency(Math.max(0, Number(feeStudent.remainingFee) - Number(feeAmount)))}</strong>
                </p>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 p-6 border-t dark:border-gray-700 border-gray-100">
            <button onClick={() => setShowFeeModal(false)}
              className="px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">Cancel</button>
            <button onClick={recordPayment} disabled={recordingFee || !feeAmount || Number(feeAmount) <= 0}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">
              {recordingFee ? 'Recording...' : `Record ₹${feeAmount || '0'}`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderViewStudentModal() {
    if (!viewStudent) return null;
    const pct = Number(viewStudent.totalFee) > 0
      ? Math.round((Number(viewStudent.paidFee) / Number(viewStudent.totalFee)) * 100) : 0;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setViewStudent(null)}>
        <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between p-6 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Student Details</h2>
  <button onClick={() => setViewStudent(null)} title="Close" className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700">
              <X size={18} />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-lg">
                {viewStudent.studentName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{viewStudent.studentName}</h3>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusBadge(viewStudent.status)}`}>{viewStudent.status}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${paymentBadge(viewStudent.paymentStatus)}`}>{viewStudent.paymentStatus}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {viewStudent.rollNumber && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300"><Hash className="w-4 h-4 text-gray-400" /> {viewStudent.rollNumber}</div>
              )}
              {viewStudent.studentPhone && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300"><Phone className="w-4 h-4 text-gray-400" /> {viewStudent.studentPhone}</div>
              )}
              {viewStudent.studentEmail && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300 col-span-2"><Mail className="w-4 h-4 text-gray-400" /> {viewStudent.studentEmail}</div>
              )}
              {viewStudent.parentName && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300"><Users className="w-4 h-4 text-gray-400" /> {viewStudent.parentName}</div>
              )}
              {viewStudent.parentPhone && (
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300"><Phone className="w-4 h-4 text-gray-400" /> {viewStudent.parentPhone}</div>
              )}
              <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300"><Calendar className="w-4 h-4 text-gray-400" /> Joined {new Date(viewStudent.joinedDate).toLocaleDateString('en-IN')}</div>
            </div>

            {/* Fee breakdown */}
            <div className="border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 pt-4">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Fee Breakdown</h4>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                  <p className="font-bold text-gray-800 dark:text-gray-100">{formatCurrency(Number(viewStudent.totalFee))}</p>
                </div>
                <div className="p-3 bg-green-50 dark:bg-green-900/30 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Paid</p>
                  <p className="font-bold text-green-700 dark:text-green-300">{formatCurrency(Number(viewStudent.paidFee))}</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-900/30 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Remaining</p>
                  <p className="font-bold text-red-600 dark:text-red-400">{formatCurrency(Number(viewStudent.remainingFee))}</p>
                </div>
              </div>
              {Number(viewStudent.totalFee) > 0 && (
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                    <span>Payment Progress</span><span>{pct}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className={`h-2 rounded-full ${pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )}
            </div>

            {viewStudent.notes && (
              <div className="border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 pt-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Notes</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">{viewStudent.notes}</p>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 p-6 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700">
            <button onClick={() => { setViewStudent(null); openFeeModal(viewStudent); }}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
              <CreditCard className="w-4 h-4 inline mr-1" /> Record Payment
            </button>
            <button onClick={() => { setViewStudent(null); openStudentModal(viewStudent); }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm">
              <Edit2 className="w-4 h-4 inline mr-1" /> Edit
            </button>
          </div>
        </div>
      </div>
    );
  }

  function renderDeleteConfirm() {
    if (!deleteTarget) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setDeleteTarget(null)}>
        <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">
              Delete {deleteTarget.type === 'batch' ? 'Batch' : 'Student'}?
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>?
              {deleteTarget.type === 'batch' && ' All students in this batch will also be removed.'}
              {' '}This action cannot be undone.
            </p>
          </div>
          <div className="flex gap-3 p-6 border-t dark:border-gray-700 border-gray-100">
            <button onClick={() => setDeleteTarget(null)} className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
              Cancel
            </button>
            <button onClick={confirmDelete} disabled={deleting}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    );
  }
};

export default TeacherBatches;
