import React, { useState } from 'react';
import {
  Upload,
  Download,
  CheckCircle,
  AlertCircle,
  XCircle,
  FileSpreadsheet,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Layers,
  TrendingUp,
  Activity,
  Database,
} from 'lucide-react';
import {
  downloadImportTemplate,
  previewCsvImport,
  confirmCsvImport,
} from '../services/cfAdmin.api';

type ImportType = 'fees' | 'placements' | 'cutoffs' | 'programmes';

interface ImportSummary {
  totalRows: number;
  validCount: number;
  rejectedCount: number;
}

export const CfImportWizard: React.FC = () => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [importType, setImportType] = useState<ImportType>('fees');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Preview state
  const [previewToken, setPreviewToken] = useState<string | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [validRows, setValidRows] = useState<any[]>([]);
  const [rejectedRows, setRejectedRows] = useState<Array<{ rowNumber: number; raw: any; reason: string }>>([]);

  // Result state
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [importedCount, setImportedCount] = useState<number>(0);
  const [affectedCollegesCount, setAffectedCollegesCount] = useState<number>(0);

  const handleDownloadTemplate = async () => {
    try {
      await downloadImportTemplate(importType);
    } catch (err: any) {
      alert(`Failed to download template: ${err.message}`);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.name.toLowerCase().endsWith('.csv')) {
        setError('Only CSV (.csv) files are permitted.');
        setSelectedFile(null);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File size exceeds the 5 MB limit.');
        setSelectedFile(null);
        return;
      }
      setError(null);
      setSelectedFile(file);
    }
  };

  const handleUploadAndPreview = async () => {
    if (!selectedFile) {
      setError('Please select a valid CSV file');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await previewCsvImport(importType, selectedFile);
      if (res.success) {
        setPreviewToken(res.previewToken);
        setSummary(res.summary);
        setValidRows(res.validRowsPreview || []);
        setRejectedRows(res.rejectedRows || []);
        setStep(3);
      } else {
        setError(res.message || 'CSV validation failed on server.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to upload CSV');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCommit = async () => {
    if (!previewToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await confirmCsvImport(importType, previewToken);
      if (res.success) {
        setResultMessage(res.message);
        setImportedCount(res.importedCount || 0);
        setAffectedCollegesCount(res.collegesAffectedCount || 0);
        setStep(4);
      } else {
        setError(res.message || 'Transaction commit failed.');
      }
    } catch (err: any) {
      setError(err.message || 'Transaction commit failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setSelectedFile(null);
    setPreviewToken(null);
    setSummary(null);
    setValidRows([]);
    setRejectedRows([]);
    setResultMessage(null);
    setError(null);
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-sm">
      {/* Wizard Progress Stepper */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-5 mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-primary-600" />
            Bulk CSV Ingestion Wizard
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Atomically validate and import fees, placements, cutoffs, and academic programmes.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span
            className={`px-3 py-1 rounded-full ${
              step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
            }`}
          >
            1. Select Type
          </span>
          <span className="text-gray-400">→</span>
          <span
            className={`px-3 py-1 rounded-full ${
              step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
            }`}
          >
            2. Upload
          </span>
          <span className="text-gray-400">→</span>
          <span
            className={`px-3 py-1 rounded-full ${
              step >= 3 ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
            }`}
          >
            3. Review Preview
          </span>
          <span className="text-gray-400">→</span>
          <span
            className={`px-3 py-1 rounded-full ${
              step === 4 ? 'bg-emerald-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'
            }`}
          >
            4. Confirmed
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: Select Type & Download Template */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Choose Data Category to Ingest:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => setImportType('fees')}
                className={`p-4 border rounded-xl text-left transition flex flex-col justify-between ${
                  importType === 'fees'
                    ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/20 ring-2 ring-primary-500'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-gray-900 dark:text-white">Fee Structures</span>
                  <Layers className="w-5 h-5 text-emerald-500" />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Tuition, hostel, and total annual course fees by student quota.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setImportType('placements')}
                className={`p-4 border rounded-xl text-left transition flex flex-col justify-between ${
                  importType === 'placements'
                    ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/20 ring-2 ring-primary-500'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-gray-900 dark:text-white">Placement Stats</span>
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Median packages, average packages, students placed, and graduation counts.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setImportType('cutoffs')}
                className={`p-4 border rounded-xl text-left transition flex flex-col justify-between ${
                  importType === 'cutoffs'
                    ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/20 ring-2 ring-primary-500'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-gray-900 dark:text-white">Cutoff Ranks</span>
                  <Activity className="w-5 h-5 text-purple-500" />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  JoSAA & state counselling opening/closing ranks by category & gender pool.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setImportType('programmes')}
                className={`p-4 border rounded-xl text-left transition flex flex-col justify-between ${
                  importType === 'programmes'
                    ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-900/20 ring-2 ring-primary-500'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-gray-900 dark:text-white">Programmes</span>
                  <Database className="w-5 h-5 text-orange-500" />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Degree offerings, durations, intake seats, and entrance exams.
                </p>
              </button>
            </div>
          </div>

          {/* Download Official Template */}
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                Download Official {importType.toUpperCase()} CSV Template
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Pre-formatted headers with mandatory provenance columns (source_name, source_url, academic_year).
              </p>
            </div>
            <button
              onClick={handleDownloadTemplate}
              className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-lg text-xs font-semibold flex items-center gap-2 transition"
            >
              <Download className="w-4 h-4 text-primary-600" />
              Download Template
            </button>
          </div>

          <div className="flex justify-end">
            <button
              onClick={() => setStep(2)}
              className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 transition"
            >
              Next: Select File <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Upload CSV File */}
      {step === 2 && (
        <div className="space-y-6">
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center bg-gray-50 dark:bg-gray-700/30">
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1">
              Select or Drop CSV File for {importType.toUpperCase()}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Maximum file size: 5 MB (up to 20,000 rows). Must be a valid CSV file.
            </p>

            <input
              type="file"
              id="csvFileInput"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <label
              htmlFor="csvFileInput"
              className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-2 transition"
            >
              Browse CSV File
            </label>

            {selectedFile && (
              <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg max-w-md mx-auto text-xs text-emerald-800 dark:text-emerald-300 flex items-center justify-between">
                <span className="font-semibold truncate">{selectedFile.name}</span>
                <span className="text-gray-500 dark:text-gray-400">
                  ({(selectedFile.size / 1024).toFixed(1)} KB)
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={() => setStep(1)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <button
              onClick={handleUploadAndPreview}
              disabled={!selectedFile || loading}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 text-white transition ${
                !selectedFile || loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-primary-600 hover:bg-primary-700'
              }`}
            >
              {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
              Validate & Preview Rows <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Preview & Confirmation */}
      {step === 3 && summary && (
        <div className="space-y-6">
          {/* Summary Counts Header */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 rounded-xl">
              <span className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">Total Rows Read</span>
              <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {summary.totalRows.toLocaleString()}
              </div>
            </div>

            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
              <span className="text-xs text-emerald-700 dark:text-emerald-300 uppercase font-semibold">Valid Rows (Will Commit)</span>
              <div className="text-2xl font-bold text-emerald-800 dark:text-emerald-100 mt-1">
                {summary.validCount.toLocaleString()}
              </div>
            </div>

            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <span className="text-xs text-red-700 dark:text-red-300 uppercase font-semibold">Rejected Rows</span>
              <div className="text-2xl font-bold text-red-800 dark:text-red-100 mt-1">
                {summary.rejectedCount.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Rejected Rows Table if any */}
          {rejectedRows.length > 0 && (
            <div className="border border-red-200 dark:border-red-800 rounded-xl overflow-hidden">
              <div className="bg-red-50 dark:bg-red-900/30 px-4 py-2.5 border-b border-red-200 dark:border-red-800 flex items-center justify-between">
                <span className="text-xs font-bold text-red-800 dark:text-red-200 uppercase tracking-wider flex items-center gap-1.5">
                  <XCircle className="w-4 h-4 text-red-500" />
                  Rejected Rows Details ({rejectedRows.length})
                </span>
                <span className="text-xs text-red-600 dark:text-red-300">These rows will be skipped safely</span>
              </div>
              <div className="max-h-60 overflow-y-auto text-xs">
                <table className="w-full text-left">
                  <thead className="bg-red-50/50 dark:bg-red-900/10 text-gray-700 dark:text-gray-300 font-semibold border-b border-red-100 dark:border-red-900/30">
                    <tr>
                      <th className="px-4 py-2 w-16">Row #</th>
                      <th className="px-4 py-2 w-48">Identifier</th>
                      <th className="px-4 py-2">Rejection Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {rejectedRows.map((rej, idx) => (
                      <tr key={idx} className="hover:bg-red-50/30 dark:hover:bg-red-900/10">
                        <td className="px-4 py-2 font-mono text-gray-500">{rej.rowNumber}</td>
                        <td className="px-4 py-2 font-mono text-gray-800 dark:text-gray-200">
                          {rej.raw.aishe_code || rej.raw.slug || '—'}
                        </td>
                        <td className="px-4 py-2 text-red-600 dark:text-red-400 font-medium">
                          {rej.reason}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Valid Rows Preview Table */}
          <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
            <div className="bg-gray-50 dark:bg-gray-700/50 px-4 py-2.5 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                Valid Rows Sample (Showing up to {validRows.length})
              </span>
              <span className="text-xs text-gray-500">Atomic single-transaction commit</span>
            </div>
            <div className="max-h-60 overflow-y-auto text-xs">
              <table className="w-full text-left">
                <thead className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 font-semibold">
                  <tr>
                    <th className="px-4 py-2">College Name</th>
                    <th className="px-4 py-2">Academic Year</th>
                    <th className="px-4 py-2">Key Data</th>
                    <th className="px-4 py-2">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {validRows.map((v, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                      <td className="px-4 py-2 font-medium text-gray-900 dark:text-white truncate max-w-xs">
                        {v.collegeName}
                      </td>
                      <td className="px-4 py-2 text-gray-500">{v.academicYear}</td>
                      <td className="px-4 py-2 text-gray-800 dark:text-gray-200">
                        {importType === 'fees' && `₹${v.amountInr.toLocaleString()} (${v.feeType})`}
                        {importType === 'placements' && `Median: ₹${(v.medianPackageInr || 0).toLocaleString()} | Rate: ${v.placementRatePct || '—'}%`}
                        {importType === 'cutoffs' && `${v.exam} - ${v.programNameRaw} (Closing: ${v.closingRank || '—'})`}
                        {importType === 'programmes' && `${v.programName} (${v.degreeLevel.toUpperCase()})`}
                      </td>
                      <td className="px-4 py-2 text-gray-500 truncate max-w-xs">{v.sourceName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              onClick={() => setStep(2)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Cancel & Re-upload
            </button>

            <button
              onClick={handleConfirmCommit}
              disabled={summary.validCount === 0 || loading}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 text-white transition ${
                summary.validCount === 0 || loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
              Confirm & Commit {summary.validCount} Records <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Ingestion Complete Success Screen */}
      {step === 4 && (
        <div className="py-8 text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Bulk Ingestion Succeeded</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 max-w-lg mx-auto">
            {resultMessage || `Successfully committed records in ONE database transaction.`}
          </p>
          <div className="flex items-center justify-center gap-6 py-2 text-sm">
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <span className="text-xs text-gray-500">Records Written:</span>{' '}
              <span className="font-bold text-gray-900 dark:text-white">{importedCount}</span>
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <span className="text-xs text-gray-500">Colleges Updated:</span>{' '}
              <span className="font-bold text-gray-900 dark:text-white">{affectedCollegesCount}</span>
            </div>
          </div>

          <div className="pt-4">
            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-semibold transition"
            >
              Import Another File
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
