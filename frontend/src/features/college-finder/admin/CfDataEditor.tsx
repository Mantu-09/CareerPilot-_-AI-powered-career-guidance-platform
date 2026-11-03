import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  GraduationCap,
  MapPin,
  CheckCircle,
  AlertCircle,
  XCircle,
  Layers,
  TrendingUp,
  Activity,
  Database,
  RefreshCw,
  X,
  Save,
} from 'lucide-react';
import {
  searchCollegesForAdmin,
  getCollegeDetailForAdmin,
  createFeeRecord,
  updateFeeRecord,
  deleteFeeRecord,
  createPlacementRecord,
  updatePlacementRecord,
  deletePlacementRecord,
  createCutoffRecord,
  updateCutoffRecord,
  deleteCutoffRecord,
  createProgrammeRecord,
  updateProgrammeRecord,
  deleteProgrammeRecord,
} from '../services/cfAdmin.api';

export const CfDataEditor: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [selectedCollege, setSelectedCollege] = useState<any | null>(null);
  const [loadingCollege, setLoadingCollege] = useState(false);
  const [activeTab, setActiveTab] = useState<'fees' | 'placements' | 'cutoffs' | 'programmes'>('fees');

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingRecord, setEditingRecord] = useState<any | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);

  // Autocomplete debounce
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await searchCollegesForAdmin(searchQuery);
        if (res.success && res.data) {
          setSuggestions(res.data);
        }
      } catch (err) {
        // silent fail
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectCollege = async (collegeSummary: any) => {
    setSearchQuery('');
    setSuggestions([]);
    setLoadingCollege(true);
    setFeedback(null);
    try {
      const res = await getCollegeDetailForAdmin(collegeSummary.slug || collegeSummary.id);
      if (res.success && res.data) {
        setSelectedCollege(res.data);
      } else {
        setFeedback({ type: 'error', message: res.message || 'Failed to load college details' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Network error' });
    } finally {
      setLoadingCollege(false);
    }
  };

  const reloadCurrentCollege = async () => {
    if (!selectedCollege) return;
    try {
      const res = await getCollegeDetailForAdmin(selectedCollege.slug || selectedCollege.id);
      if (res.success && res.data) {
        setSelectedCollege(res.data);
      }
    } catch (err) {
      // silent
    }
  };

  // Open modal for Create
  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingRecord(null);
    setFormData({
      academicYear: '2024-25',
      sourceName: 'Admin Manual Audit',
      sourceUrl: selectedCollege?.websiteUrl || '',
      verifiedStatus: 'unverified',
    });
    setModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (record: any) => {
    setModalMode('edit');
    setEditingRecord(record);
    setFormData({ ...record });
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this record? This action will be audited.')) return;
    try {
      let res: any;
      if (activeTab === 'fees') res = await deleteFeeRecord(id);
      else if (activeTab === 'placements') res = await deletePlacementRecord(id);
      else if (activeTab === 'cutoffs') res = await deleteCutoffRecord(id);
      else if (activeTab === 'programmes') res = await deleteProgrammeRecord(id);

      if (res.success) {
        setFeedback({ type: 'success', message: 'Record deleted successfully' });
        await reloadCurrentCollege();
      } else {
        setFeedback({ type: 'error', message: res.message || 'Failed to delete record' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const payload = {
        ...formData,
        collegeId: selectedCollege.id,
      };

      let res: any;
      if (modalMode === 'create') {
        if (activeTab === 'fees') res = await createFeeRecord(payload);
        else if (activeTab === 'placements') res = await createPlacementRecord(payload);
        else if (activeTab === 'cutoffs') res = await createCutoffRecord(payload);
        else if (activeTab === 'programmes') res = await createProgrammeRecord(payload);
      } else {
        const id = editingRecord.id;
        if (activeTab === 'fees') res = await updateFeeRecord(id, payload);
        else if (activeTab === 'placements') res = await updatePlacementRecord(id, payload);
        else if (activeTab === 'cutoffs') res = await updateCutoffRecord(id, payload);
        else if (activeTab === 'programmes') res = await updateProgrammeRecord(id, payload);
      }

      if (res && res.success) {
        setFeedback({
          type: 'success',
          message: `Record ${modalMode === 'create' ? 'created' : 'updated'} successfully`,
        });
        setModalOpen(false);
        await reloadCurrentCollege();
      } else {
        alert(res?.message || 'Operation failed');
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'official_source':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
            Official Source
          </span>
        );
      case 'verified':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300">
            Verified
          </span>
        );
      case 'disputed':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300">
            Disputed
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
            Unverified
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* College Search Box */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm relative">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
          Search College by Name or AISHE Code:
        </label>
        <div className="relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Type at least 2 characters (e.g. 'IIT Delhi', 'U-0100', 'BITS')..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 bg-gray-50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:outline-none"
          />
          {isSearching && (
            <RefreshCw className="w-4 h-4 text-primary-500 animate-spin absolute right-3 top-3.5" />
          )}
        </div>

        {/* Suggestion Dropdown */}
        {suggestions.length > 0 && (
          <div className="absolute left-5 right-5 top-[92px] z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-700">
            {suggestions.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelectCollege(item)}
                className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/70 flex items-center justify-between transition"
              >
                <div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">
                    {item.name}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-0.5">
                    <span className="font-mono text-primary-600 dark:text-primary-400">
                      {item.aisheCode || item.aishe_code || '—'}
                    </span>
                    <span>•</span>
                    <span>{item.city ? `${item.city}, ` : ''}{item.state}</span>
                  </div>
                </div>
                {item.latestNirfRank && (
                  <span className="text-xs px-2 py-0.5 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded font-bold">
                    NIRF #{item.latestNirfRank}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl text-sm flex items-center gap-3 border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
              : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {loadingCollege && (
        <div className="p-12 text-center text-gray-500">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-primary-600" />
          Loading College Profile...
        </div>
      )}

      {/* Selected College Detail Header Card */}
      {selectedCollege && !loadingCollege && (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-200 dark:border-gray-700">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedCollege.name}
                </h2>
                <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-primary-100 dark:bg-primary-900/40 text-primary-800 dark:text-primary-300 rounded-full">
                  {selectedCollege.aisheCode || selectedCollege.aishe_code || 'No AISHE'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {selectedCollege.district ? `${selectedCollege.district}, ` : ''}
                  {selectedCollege.state}
                </span>
                <span>•</span>
                <span className="capitalize">{selectedCollege.institutionCategory || selectedCollege.institution_category}</span>
                {selectedCollege.yearEstablished && (
                  <>
                    <span>•</span>
                    <span>Est. {selectedCollege.yearEstablished}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-gray-500">Completeness</div>
                <div className="text-lg font-bold text-primary-600 dark:text-primary-400">
                  {selectedCollege.dataCompletenessScore || selectedCollege.data_completeness_score || 0} / 100
                </div>
              </div>

              {selectedCollege.latestNirfRank && (
                <div className="text-right pl-4 border-l border-gray-200 dark:border-gray-700">
                  <div className="text-xs text-gray-500">NIRF 2025</div>
                  <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                    Rank #{selectedCollege.latestNirfRank}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Subtabs for College Data */}
          <div className="flex items-center justify-between pt-5 mb-4">
            <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 w-full">
              <button
                onClick={() => setActiveTab('fees')}
                className={`px-4 py-2 text-sm font-semibold border-b-2 transition flex items-center gap-1.5 ${
                  activeTab === 'fees'
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Layers className="w-4 h-4" /> Fees ({selectedCollege.fees?.length || 0})
              </button>

              <button
                onClick={() => setActiveTab('placements')}
                className={`px-4 py-2 text-sm font-semibold border-b-2 transition flex items-center gap-1.5 ${
                  activeTab === 'placements'
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <TrendingUp className="w-4 h-4" /> Placements ({selectedCollege.placements?.length || 0})
              </button>

              <button
                onClick={() => setActiveTab('cutoffs')}
                className={`px-4 py-2 text-sm font-semibold border-b-2 transition flex items-center gap-1.5 ${
                  activeTab === 'cutoffs'
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Activity className="w-4 h-4" /> Cutoffs ({selectedCollege.cutoffs?.length || 0})
              </button>

              <button
                onClick={() => setActiveTab('programmes')}
                className={`px-4 py-2 text-sm font-semibold border-b-2 transition flex items-center gap-1.5 ${
                  activeTab === 'programmes'
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Database className="w-4 h-4" /> Programmes ({selectedCollege.programs?.length || 0})
              </button>
            </div>

            <button
              onClick={handleOpenCreate}
              className="px-3.5 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ml-4 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Add Record
            </button>
          </div>

          {/* TAB 1: FEES TABLE */}
          {activeTab === 'fees' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5">Amount (INR)</th>
                    <th className="px-4 py-2.5">Academic Year</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Source</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {(selectedCollege.fees || []).map((fee: any) => (
                    <tr key={fee.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                      <td className="px-4 py-2.5 font-bold uppercase text-gray-800 dark:text-gray-200">
                        {fee.feeType}
                      </td>
                      <td className="px-4 py-2.5 capitalize text-gray-600 dark:text-gray-400">
                        {fee.studentCategory}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-gray-900 dark:text-white">
                        ₹{Number(fee.amountInr || fee.value).toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 text-gray-500">{fee.academicYear}</td>
                      <td className="px-4 py-2.5">{getStatusBadge(fee.verifiedStatus || fee.verified_status)}</td>
                      <td className="px-4 py-2.5 text-gray-500 truncate max-w-xs">{fee.sourceName || fee.source_name}</td>
                      <td className="px-4 py-2.5 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(fee)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-blue-600 transition"
                          title="Edit & Change Status"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(fee.id)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-red-600 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!selectedCollege.fees || selectedCollege.fees.length === 0) && (
                    <tr>
                      <td colSpan={7} className="text-center py-6 text-gray-400">
                        No fee structures recorded for this college yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 2: PLACEMENTS TABLE */}
          {activeTab === 'placements' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Academic Year</th>
                    <th className="px-4 py-2.5">Median Package</th>
                    <th className="px-4 py-2.5">Average Package</th>
                    <th className="px-4 py-2.5">Placed / Graduated</th>
                    <th className="px-4 py-2.5">Placement %</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {(selectedCollege.placements || []).map((p: any) => (
                    <tr key={p.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                      <td className="px-4 py-2.5 font-bold text-gray-900 dark:text-white">{p.academicYear}</td>
                      <td className="px-4 py-2.5 font-semibold text-emerald-600">
                        {p.medianPackageInr ? `₹${Number(p.medianPackageInr).toLocaleString()}` : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-gray-700 dark:text-gray-300">
                        {p.averagePackageInr ? `₹${Number(p.averagePackageInr).toLocaleString()}` : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600 dark:text-gray-400">
                        {p.studentsPlaced ?? '—'} / {p.studentsGraduated ?? '—'}
                      </td>
                      <td className="px-4 py-2.5 font-bold text-gray-800 dark:text-gray-200">
                        {p.placementRatePct ? `${p.placementRatePct}%` : '—'}
                      </td>
                      <td className="px-4 py-2.5">{getStatusBadge(p.verifiedStatus || p.verified_status)}</td>
                      <td className="px-4 py-2.5 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-blue-600 transition"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-red-600 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!selectedCollege.placements || selectedCollege.placements.length === 0) && (
                    <tr>
                      <td colSpan={7} className="text-center py-6 text-gray-400">
                        No placement statistics recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: CUTOFFS TABLE */}
          {activeTab === 'cutoffs' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Exam</th>
                    <th className="px-4 py-2.5">Program Name</th>
                    <th className="px-4 py-2.5">Year / Round</th>
                    <th className="px-4 py-2.5">Quota / Category</th>
                    <th className="px-4 py-2.5">Closing Rank</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {(selectedCollege.cutoffs || []).map((cut: any) => (
                    <tr key={cut.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                      <td className="px-4 py-2.5 font-bold text-gray-900 dark:text-white">{cut.exam}</td>
                      <td className="px-4 py-2.5 text-gray-800 dark:text-gray-200 truncate max-w-xs">
                        {cut.programNameRaw}
                      </td>
                      <td className="px-4 py-2.5 text-gray-500">
                        {cut.year} {cut.round ? `(${cut.round})` : ''}
                      </td>
                      <td className="px-4 py-2.5 text-gray-500">
                        {cut.quota || '—'} / {cut.seatCategory || 'OPEN'}
                      </td>
                      <td className="px-4 py-2.5 font-mono font-bold text-primary-600">
                        {cut.closingRank?.toLocaleString() || '—'}
                      </td>
                      <td className="px-4 py-2.5">{getStatusBadge(cut.verifiedStatus || cut.verified_status)}</td>
                      <td className="px-4 py-2.5 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(cut)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-blue-600 transition"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cut.id)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-red-600 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!selectedCollege.cutoffs || selectedCollege.cutoffs.length === 0) && (
                    <tr>
                      <td colSpan={7} className="text-center py-6 text-gray-400">
                        No cutoff ranks recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 4: PROGRAMMES TABLE */}
          {activeTab === 'programmes' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Program Name</th>
                    <th className="px-4 py-2.5">Level</th>
                    <th className="px-4 py-2.5">Stream</th>
                    <th className="px-4 py-2.5">Intake</th>
                    <th className="px-4 py-2.5">Duration</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {(selectedCollege.programs || []).map((prog: any) => (
                    <tr key={prog.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30">
                      <td className="px-4 py-2.5 font-bold text-gray-900 dark:text-white">
                        {prog.programName}
                      </td>
                      <td className="px-4 py-2.5 uppercase font-bold text-primary-600">
                        {prog.degreeLevel}
                      </td>
                      <td className="px-4 py-2.5 capitalize text-gray-600 dark:text-gray-400">
                        {prog.stream || '—'}
                      </td>
                      <td className="px-4 py-2.5 text-gray-700 dark:text-gray-300 font-semibold">
                        {prog.intake ? `${prog.intake} seats` : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-gray-500">
                        {prog.durationYears ? `${prog.durationYears} Years` : '—'}
                      </td>
                      <td className="px-4 py-2.5 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(prog)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-blue-600 transition"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(prog.id)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-red-600 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!selectedCollege.programs || selectedCollege.programs.length === 0) && (
                    <tr>
                      <td colSpan={6} className="text-center py-6 text-gray-400">
                        No academic programmes listed yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-base font-bold text-gray-900 dark:text-white capitalize">
                {modalMode} {activeTab.slice(0, -1)} Record
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="space-y-4 text-xs">
              {/* Form inputs depending on activeTab */}
              {activeTab === 'fees' && (
                <>
                  <div>
                    <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Fee Type</label>
                    <select
                      value={formData.feeType || 'tuition'}
                      onChange={(e) => setFormData({ ...formData, feeType: e.target.value })}
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                    >
                      <option value="tuition">Tuition Fee</option>
                      <option value="total_course">Total Course Fee</option>
                      <option value="hostel">Hostel & Mess Fee</option>
                      <option value="other">Other Fees</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Amount (INR)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.amountInr ?? ''}
                      onChange={(e) => setFormData({ ...formData, amountInr: Number(e.target.value) })}
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      placeholder="e.g. 150000"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Student Category</label>
                    <select
                      value={formData.studentCategory || 'all'}
                      onChange={(e) => setFormData({ ...formData, studentCategory: e.target.value })}
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                    >
                      <option value="all">All / General</option>
                      <option value="general">General</option>
                      <option value="obc">OBC</option>
                      <option value="sc">SC</option>
                      <option value="st">ST</option>
                      <option value="ews">EWS</option>
                    </select>
                  </div>
                </>
              )}

              {activeTab === 'placements' && (
                <>
                  <div>
                    <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Median Package (INR)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.medianPackageInr ?? ''}
                      onChange={(e) => setFormData({ ...formData, medianPackageInr: Number(e.target.value) })}
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      placeholder="e.g. 1800000"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Average Package (INR)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.averagePackageInr ?? ''}
                      onChange={(e) => setFormData({ ...formData, averagePackageInr: Number(e.target.value) })}
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      placeholder="e.g. 2100000"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Placed Count</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.studentsPlaced ?? ''}
                        onChange={(e) => setFormData({ ...formData, studentsPlaced: Number(e.target.value) })}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Graduated Count</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.studentsGraduated ?? ''}
                        onChange={(e) => setFormData({ ...formData, studentsGraduated: Number(e.target.value) })}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'cutoffs' && (
                <>
                  <div>
                    <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Exam Name</label>
                    <input
                      type="text"
                      required
                      value={formData.exam || ''}
                      onChange={(e) => setFormData({ ...formData, exam: e.target.value })}
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      placeholder="e.g. JEE Advanced, NEET-UG, CAT"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Program Name Raw</label>
                    <input
                      type="text"
                      required
                      value={formData.programNameRaw || ''}
                      onChange={(e) => setFormData({ ...formData, programNameRaw: e.target.value })}
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      placeholder="e.g. Computer Science and Engineering (4 Years B.Tech)"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Year</label>
                      <input
                        type="number"
                        required
                        min="2000"
                        max="2100"
                        value={formData.year || 2024}
                        onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Closing Rank</label>
                      <input
                        type="number"
                        min="1"
                        value={formData.closingRank ?? ''}
                        onChange={(e) => setFormData({ ...formData, closingRank: Number(e.target.value) })}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'programmes' && (
                <>
                  <div>
                    <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Program Name</label>
                    <input
                      type="text"
                      required
                      value={formData.programName || ''}
                      onChange={(e) => setFormData({ ...formData, programName: e.target.value })}
                      className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      placeholder="e.g. Bachelor of Technology in Electrical Engineering"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Degree Level</label>
                      <select
                        value={formData.degreeLevel || 'ug'}
                        onChange={(e) => setFormData({ ...formData, degreeLevel: e.target.value })}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      >
                        <option value="ug">UG (Undergraduate)</option>
                        <option value="pg">PG (Postgraduate)</option>
                        <option value="diploma">Diploma</option>
                        <option value="phd">PhD</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Intake (Seats)</label>
                      <input
                        type="number"
                        min="1"
                        value={formData.intake ?? ''}
                        onChange={(e) => setFormData({ ...formData, intake: Number(e.target.value) })}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Verified Status State Machine Field */}
              {activeTab !== 'programmes' && (
                <div>
                  <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">
                    Verified Status (Transition Scheme)
                  </label>
                  <select
                    value={formData.verifiedStatus || 'unverified'}
                    onChange={(e) => setFormData({ ...formData, verifiedStatus: e.target.value })}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                  >
                    <option value="unverified">Unverified</option>
                    <option value="verified">Verified (Checked by Admin)</option>
                    <option value="disputed">Disputed</option>
                    <option value="official_source">Official Source</option>
                  </select>
                </div>
              )}

              {/* Provenance Fields */}
              <div className="pt-2 border-t border-gray-100 dark:border-gray-700">
                <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Source Name *</label>
                <input
                  type="text"
                  required
                  value={formData.sourceName || ''}
                  onChange={(e) => setFormData({ ...formData, sourceName: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-1">Source URL</label>
                <input
                  type="url"
                  value={formData.sourceUrl || ''}
                  onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-transparent text-gray-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded text-gray-600 dark:text-gray-300 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded font-semibold flex items-center gap-1.5"
                >
                  {submitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <Save className="w-3.5 h-3.5" />
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
