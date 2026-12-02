/**
 * CollegeVerifyPage.tsx — Phase 7: Accreditation & Scam Shield
 *
 * Dedicated verification page at /colleges/verify.
 * Allows users to search by college name or paste raw brochure text to get
 * an authoritative, 8-field verification matrix, clear plain-language verdict,
 * official portal links, and a correction submission flow.
 */

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Search,
  FileText,
  ExternalLink,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  ArrowRight,
  Info,
  Building2,
  GraduationCap,
  Award,
  Send,
} from 'lucide-react';
import { verifyCollege, submitCorrection, getSuggestions } from '../services/collegeFinderApi';
import {
  VerificationResult,
  RecognitionStatusItem,
  CollegeSuggestion,
  CorrectionSubmissionInput,
} from '../types/collegeFinder.types';

export const CollegeVerifyPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'name' | 'brochure'>('name');
  const [nameQuery, setNameQuery] = useState('');
  const [brochureText, setBrochureText] = useState('');
  const [suggestions, setSuggestions] = useState<CollegeSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCollegeId, setSelectedCollegeId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);

  // Correction Modal State
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [correctionForm, setCorrectionForm] = useState<CorrectionSubmissionInput>({
    reporterName: '',
    reporterEmail: '',
    reporterRole: 'student',
    entityType: 'accreditation_scam_shield',
    subject: '',
    description: '',
    evidenceUrl: '',
  });
  const [correctionSubmitting, setCorrectionSubmitting] = useState(false);
  const [correctionSuccess, setCorrectionSuccess] = useState<string | null>(null);
  const [correctionError, setCorrectionError] = useState<string | null>(null);

  // Autocomplete debouncing
  useEffect(() => {
    if (activeTab !== 'name' || nameQuery.trim().length < 2 || selectedCollegeId) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const items = await getSuggestions(nameQuery);
        setSuggestions(items);
        setShowSuggestions(true);
      } catch (_err) {
        setSuggestions([]);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [nameQuery, activeTab, selectedCollegeId]);

  const handleSelectCollege = (s: CollegeSuggestion) => {
    setNameQuery(s.name);
    setSelectedCollegeId(s.id);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    const q = activeTab === 'name' ? nameQuery.trim() : brochureText.trim();
    if (!q && !selectedCollegeId) {
      setError('Please enter a college name or paste brochure text to verify.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await verifyCollege({
        collegeId: selectedCollegeId || undefined,
        name: activeTab === 'name' ? nameQuery.trim() : undefined,
        brochureText: activeTab === 'brochure' ? brochureText.trim() : undefined,
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    setCorrectionError(null);
    setCorrectionSuccess(null);

    if (!correctionForm.reporterName || !correctionForm.reporterEmail || !correctionForm.subject || !correctionForm.description) {
      setCorrectionError('Please fill in all required fields.');
      return;
    }

    setCorrectionSubmitting(true);
    try {
      const resp = await submitCorrection({
        ...correctionForm,
        collegeId: result?.college?.id || undefined,
      });
      setCorrectionSuccess(resp.message || 'Correction submitted successfully. We aim to acknowledge general support requests within 3 business days.');
      setTimeout(() => {
        setShowCorrectionModal(false);
        setCorrectionSuccess(null);
      }, 3000);
    } catch (err: any) {
      setCorrectionError(err.message || 'Failed to submit correction.');
    } finally {
      setCorrectionSubmitting(false);
    }
  };

  const renderStatusBadge = (item: RecognitionStatusItem) => {
    switch (item.status) {
      case 'Yes':
      case 'Clean':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            {item.status}
          </span>
        );
      case 'Appears on alert list':
      case 'No':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
            <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            {item.status}
          </span>
        );
      case 'Similar name, verify':
      case 'Validity expired':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            {item.status}
          </span>
        );
      case 'Not applicable':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
            N/A
          </span>
        );
      case 'Not checked':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            {item.status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            CareerPilot Scam Shield & Official Accreditation Registry
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            One-Tap College Recognition Check
          </h1>
          <p className="max-w-2xl mx-auto text-base text-slate-600 dark:text-slate-400">
            Verify whether an institution holds legitimate government approval (AISHE, UGC, AICTE, NMC), active NAAC & NBA accreditations, and screen against the official UGC Fake Universities list.
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 sm:p-8 space-y-6">
          {/* Tabs */}
          <div className="flex border-b border-slate-200 dark:border-slate-700">
            <button
              onClick={() => { setActiveTab('name'); setError(null); }}
              className={`flex items-center gap-2 pb-3 px-4 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === 'name'
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <Search className="w-4 h-4" />
              Search College Name
            </button>
            <button
              onClick={() => { setActiveTab('brochure'); setError(null); }}
              className={`flex items-center gap-2 pb-3 px-4 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === 'brochure'
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <FileText className="w-4 h-4" />
              Paste Brochure / Website Text
            </button>
          </div>

          <form onSubmit={handleVerify} className="space-y-4">
            {activeTab === 'name' ? (
              <div className="relative">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Institution Name or Acronym
                </label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={nameQuery}
                    onChange={(e) => {
                      setNameQuery(e.target.value);
                      setSelectedCollegeId(null);
                    }}
                    placeholder="e.g. Indian Institute of Technology Bombay, Pillai College of Engineering, Commercial University..."
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Autocomplete dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-20 mt-1 w-full bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto">
                    {suggestions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectCollege(s)}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-700/50 flex items-center justify-between transition-colors"
                      >
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">{s.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {s.city ? `${s.city}, ` : ''}{s.state} · AISHE: {s.aisheCode}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Paste Text from Admission Brochure or Website
                </label>
                <textarea
                  value={brochureText}
                  onChange={(e) => setBrochureText(e.target.value)}
                  rows={4}
                  placeholder="Paste snippet with college name, address, or affiliation claims (e.g., 'Established under Society Act, affiliated to XYZ University, recognized by UGC...')"
                  className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
              >
                {isLoading ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    Checking Registry...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Verify Credentials
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Verification Results View */}
        {result && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Verdict Card */}
            <div
              className={`rounded-2xl p-6 sm:p-8 border ${
                result.verdict.hasAlertFlag
                  ? 'bg-rose-50/80 border-rose-200 dark:bg-rose-950/30 dark:border-rose-900 text-rose-900 dark:text-rose-100'
                  : result.verdict.isNearMissCaution
                  ? 'bg-amber-50/80 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900 text-amber-900 dark:text-amber-100'
                  : 'bg-emerald-50/80 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900 text-emerald-900 dark:text-emerald-100'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-800/80 shadow-sm shrink-0">
                  {result.verdict.hasAlertFlag ? (
                    <AlertOctagon className="w-7 h-7 text-rose-600 dark:text-rose-400" />
                  ) : result.verdict.isNearMissCaution ? (
                    <AlertTriangle className="w-7 h-7 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <ShieldCheck className="w-7 h-7 text-emerald-600 dark:text-emerald-400" />
                  )}
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl sm:text-2xl font-bold">
                      {result.verdict.headline}
                    </h2>
                    {result.college?.aisheCode && (
                      <span className="text-xs px-2.5 py-1 rounded-md font-mono bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        AISHE: {result.college.aisheCode}
                      </span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed opacity-90">
                    {result.verdict.summary}
                  </p>
                  <p className="text-sm font-semibold pt-1">
                    {result.verdict.actionableAdvice}
                  </p>
                </div>
              </div>
            </div>

            {/* 8-Field Structured Verification Grid */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Authoritative Institutional Credentials Matrix
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  8 Regulatory Dimensions Checked
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-700/60">
                {Object.entries(result.statusGrid).map(([key, item]) => (
                  <div key={key} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                    <div className="space-y-1 sm:max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {item.name}
                        </span>
                        <div className="sm:hidden">{renderStatusBadge(item)}</div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.detail}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500 pt-0.5">
                        <span>Source: {item.source}</span>
                        <span>·</span>
                        <span>As of: {item.date}</span>
                      </div>
                    </div>

                    <div className="hidden sm:block shrink-0">
                      {renderStatusBadge(item)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Official Verification Links */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <ExternalLink className="w-4 h-4" />
                Cross-Check on Official Government Portals
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.officialLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 bg-slate-50 dark:bg-slate-900/50 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* Trust Receipt & Correction Notice */}
            <div className="bg-slate-100 dark:bg-slate-800/60 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
              <div className="space-y-1">
                <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Statutory Database Provenance
                </p>
                <p>
                  Checked on {new Date(result.trustReceipt.verifiedAt).toLocaleDateString()} across {result.trustReceipt.checkedDatabases.length} statutory registries.
                </p>
              </div>

              <button
                onClick={() => {
                  setCorrectionForm(prev => ({
                    ...prev,
                    subject: `Correction regarding ${result.college?.name || result.query}`,
                    collegeId: result.college?.id || null,
                  }));
                  setShowCorrectionModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 border border-indigo-200 dark:border-indigo-800 transition-colors shrink-0"
              >
                <Clock className="w-3.5 h-3.5" />
                Submit a Correction
              </button>
            </div>

          </div>
        )}

        {/* Correction Modal */}
        {showCorrectionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 dark:border-slate-700 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    Submit Credential Correction
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Our compliance team reviews all reports against primary government gazettes. We aim to acknowledge general support requests within 3 business days.
                  </p>
                </div>
                <button
                  onClick={() => setShowCorrectionModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSubmitCorrection} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={correctionForm.reporterName}
                    onChange={(e) => setCorrectionForm({ ...correctionForm, reporterName: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={correctionForm.reporterEmail}
                      onChange={(e) => setCorrectionForm({ ...correctionForm, reporterEmail: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Your Role
                    </label>
                    <select
                      value={correctionForm.reporterRole}
                      onChange={(e) => setCorrectionForm({ ...correctionForm, reporterRole: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                    >
                      <option value="student">Student / Aspirant</option>
                      <option value="parent">Parent</option>
                      <option value="faculty">College Faculty / Officer</option>
                      <option value="counsellor">Education Counsellor</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Subject / Concern *
                  </label>
                  <input
                    type="text"
                    required
                    value={correctionForm.subject}
                    onChange={(e) => setCorrectionForm({ ...correctionForm, subject: e.target.value })}
                    placeholder="e.g. NAAC Grade renewal certificate dated Dec 2025"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Description & Details *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={correctionForm.description}
                    onChange={(e) => setCorrectionForm({ ...correctionForm, description: e.target.value })}
                    placeholder="Provide details about the correct recognition status or certificate number..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Official Evidence URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={correctionForm.evidenceUrl || ''}
                    onChange={(e) => setCorrectionForm({ ...correctionForm, evidenceUrl: e.target.value })}
                    placeholder="Link to official university or statutory notification (PDF / official page)"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                  />
                </div>

                {correctionError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{correctionError}</p>
                )}
                {correctionSuccess && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{correctionSuccess}</p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCorrectionModal(false)}
                    className="px-4 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={correctionSubmitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs rounded-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {correctionSubmitting ? 'Submitting...' : 'Submit to Queue'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default CollegeVerifyPage;
