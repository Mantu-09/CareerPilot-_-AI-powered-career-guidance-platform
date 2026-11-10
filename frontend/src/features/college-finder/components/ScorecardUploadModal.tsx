/**
 * College Finder — Scorecard Upload & Multimodal Extraction Modal (Phase 12 Task 8)
 *
 * Implements:
 *   • Drag-and-drop scorecard image / PDF upload.
 *   • Multimodal AI extraction of exam, year, rank, category, percentile, and domicile.
 *   • Previews parsed values for candidate confirmation before saving to profile.
 *   • Memory-only processing notice & DPDP explicit storage consent toggle.
 *   • Zero-storage guarantee: file is immediately discarded unless student consents.
 */

import React, { useState } from 'react';
import { parseScorecard } from '../services/collegeFinderApi';
import { getTranslation } from '../i18n';

interface ScorecardUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmCredentials: (parsed: any) => void;
  lang?: string;
}

export const ScorecardUploadModal: React.FC<ScorecardUploadModalProps> = ({
  isOpen,
  onClose,
  onConfirmCredentials,
  lang = 'en',
}) => {
  const t = getTranslation(lang);
  const [file, setFile] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [parsedResult, setParsedResult] = useState<any | null>(null);
  const [consentStore, setConsentStore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setParsedResult(null);
      setErrorMessage(null);
    }
  };

  const handleExtract = async () => {
    if (!file) return;
    setIsExtracting(true);
    setErrorMessage(null);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = (reader.result as string).split(',')[1];
          const res = await parseScorecard({
            fileBuffer: base64Data,
            mimeType: file.type || 'image/png',
            fileName: file.name,
            storeConsent: consentStore,
          });

          if (res.success && res.scorecard) {
            setParsedResult(res.scorecard);
          } else {
            setErrorMessage(res.message || 'Failed to extract scorecard details.');
          }
        } catch (err: any) {
          setErrorMessage(err.message || 'Failed to parse scorecard.');
        } finally {
          setIsExtracting(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error reading file.');
      setIsExtracting(false);
    }
  };

  const handleApply = () => {
    if (parsedResult) {
      onConfirmCredentials(parsedResult);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">📄</span>
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {t.scorecard.modalTitle}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg leading-none"
          >
            ✕
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-lg bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
            {errorMessage}
          </div>
        )}

        {!parsedResult ? (
          <div className="mt-4 space-y-4">
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center hover:border-indigo-500 transition-colors cursor-pointer relative">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="text-3xl mb-2">📁</div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {file ? file.name : t.scorecard.uploadPrompt}
              </p>
              <p className="text-xs text-slate-400 mt-1">Supports PDF, PNG, JPG, WebP</p>
            </div>

            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900 flex gap-2">
              <span>🔒</span>
              <span>{t.scorecard.immediateDiscardNotice}</span>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={consentStore}
                onChange={(e) => setConsentStore(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>{t.scorecard.consentStoreNotice}</span>
            </label>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={!file || isExtracting}
                onClick={handleExtract}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                {isExtracting ? (
                  <>
                    <span className="animate-spin text-sm">⏳</span>
                    <span>{t.scorecard.extracting}</span>
                  </>
                ) : (
                  <span>Extract Credentials</span>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900 flex items-center gap-2">
              <span>✅</span>
              <span>{t.scorecard.reviewTitle}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-slate-400 block">Exam</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {parsedResult.exam} ({parsedResult.year})
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">All India Rank</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                  #{parsedResult.allIndiaRank?.toLocaleString('en-IN') || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Category</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {parsedResult.category} {parsedResult.categoryRank ? `(#${parsedResult.categoryRank})` : ''}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Percentile / Score</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {parsedResult.percentile ? `${parsedResult.percentile} %ile` : parsedResult.score || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">State</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {parsedResult.state || 'National / Other State'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Confidence</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {Math.round((parsedResult.confidenceScore || 0.95) * 100)}%
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setParsedResult(null)}
                className="rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                Re-upload
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors flex items-center gap-1.5"
              >
                <span>💾</span>
                <span>{t.scorecard.applyProfile}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
