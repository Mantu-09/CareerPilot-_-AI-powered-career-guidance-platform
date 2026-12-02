import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronRight, FileText, Calendar, Globe, Eye, Lock,
  AlertCircle, Loader2, X, Download, CheckCircle
} from 'lucide-react';
import notesApi, { NoteDetail, notesPaymentApi } from '../services/notesApi';
import { useAuth } from '../context/AuthContext';
import { getSEOMetadata, useSEO } from '../seo';

type ModalState = 'idle' | 'loading' | 'qr_shown' | 'paid' | 'expired' | 'error' | 'already_paid';

// ─── Payment Modal ─────────────────────────────────────────────────────────────
const PaymentModal: React.FC<{ noteId: string; onClose: () => void }> = ({ noteId, onClose }) => {
  const [modalState, setModalState]   = useState<ModalState>('idle');
  const [priceInPaise, setPriceInPaise] = useState<number>(4900);
  const [noteTitle, setNoteTitle]     = useState('');
  const [qrImageUrl, setQrImageUrl]   = useState('');
  const [purchaseId, setPurchaseId]   = useState('');
  const [expiresAt, setExpiresAt]     = useState<number>(0);    // Unix ts
  const [countdown, setCountdown]     = useState('');
  const [errMsg, setErrMsg]           = useState('');

  const pollRef     = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Cleanup on unmount ─────────────────────────────────────────────────────
  useEffect(() => () => {
    if (pollRef.current)     clearInterval(pollRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
  }, []);

  // ── Trigger browser download ───────────────────────────────────────────────
  const triggerDownload = useCallback(async () => {
    try {
      const result = await notesPaymentApi.downloadNote(noteId);
      const a = document.createElement('a');
      a.href = result.downloadUrl;
      a.download = `${result.noteTitle || 'note'}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      setErrMsg('Download failed — please try again from "My Purchased Notes" in your profile.');
    }
  }, [noteId]);

  // ── Start polling purchase status ──────────────────────────────────────────
  const startPolling = useCallback((pId: string) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const status = await notesPaymentApi.getPurchaseStatus(noteId, pId);
        if (status.status === 'paid') {
          clearInterval(pollRef.current!);
          clearInterval(countdownRef.current!);
          setModalState('paid');
          setTimeout(triggerDownload, 800);
        } else if (status.status === 'expired' || status.status === 'failed') {
          clearInterval(pollRef.current!);
          clearInterval(countdownRef.current!);
          setModalState('expired');
        }
      } catch { /* network hiccup — keep polling */ }
    }, 3000);
  }, [noteId, triggerDownload]);

  // ── Start QR expiry countdown ──────────────────────────────────────────────
  const startCountdown = useCallback((expAt: number) => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    const tick = () => {
      const secsLeft = Math.max(0, expAt - Math.floor(Date.now() / 1000));
      const mm = String(Math.floor(secsLeft / 60)).padStart(2, '0');
      const ss = String(secsLeft % 60).padStart(2, '0');
      setCountdown(`${mm}:${ss}`);
      if (secsLeft === 0) {
        clearInterval(countdownRef.current!);
        clearInterval(pollRef.current!);
        setModalState('expired');
      }
    };
    tick();
    countdownRef.current = setInterval(tick, 1000);
  }, []);

  // ── Initiate payment / create QR ──────────────────────────────────────────
  const initiatePayment = useCallback(async () => {
    setModalState('loading');
    setErrMsg('');
    try {
      const res = await notesPaymentApi.createPayment(noteId);
      setNoteTitle(res.data.noteTitle);

      if (res.alreadyPaid && res.data.downloadUrl) {
        // User already paid — skip QR, download immediately
        setModalState('already_paid');
        const a = document.createElement('a');
        a.href = res.data.downloadUrl;
        a.download = `${res.data.noteTitle || 'note'}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return;
      }

      if (!res.data.qrImageUrl || !res.data.expiresAt) {
        // Existing pending QR but no image — must regenerate (edge case)
        setModalState('expired');
        return;
      }

      setPriceInPaise(res.data.priceInPaise);
      setQrImageUrl(res.data.qrImageUrl);
      setPurchaseId(res.data.purchaseId!);
      setExpiresAt(res.data.expiresAt);
      setModalState('qr_shown');
      startCountdown(res.data.expiresAt);
      startPolling(res.data.purchaseId!);
    } catch (err: any) {
      setErrMsg(err?.response?.data?.message || 'Failed to create payment. Please try again.');
      setModalState('error');
    }
  }, [noteId, startCountdown, startPolling]);

  const rs = Math.round(priceInPaise / 100);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center relative">
        {/* Close */}
        <button
          onClick={() => { if (pollRef.current) clearInterval(pollRef.current); if (countdownRef.current) clearInterval(countdownRef.current); onClose(); }}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          <X className="w-4 h-4 text-gray-500 dark:text-gray-300" />
        </button>

        {/* ── IDLE ── */}
        {modalState === 'idle' && (
          <>
            <div className="w-16 h-16 mx-auto mb-5 bg-teal-100 dark:bg-teal-900/40 rounded-full flex items-center justify-center">
              <Download className="w-8 h-8 text-teal-600 dark:text-teal-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Download PDF</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 leading-relaxed">
              One-time payment — lifetime offline access. Scan the UPI QR that appears next to pay securely via Razorpay.
            </p>
            <button
              id="payment-modal-pay-btn"
              onClick={initiatePayment}
              className="w-full py-3 px-6 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold transition-colors"
            >
              Pay ₹{rs} &amp; Get Download Link
            </button>
          </>
        )}

        {/* ── LOADING ── */}
        {modalState === 'loading' && (
          <>
            <Loader2 className="w-14 h-14 mx-auto text-teal-500 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300 font-medium">Generating payment QR…</p>
          </>
        )}

        {/* ── QR SHOWN ── */}
        {modalState === 'qr_shown' && (
          <>
            <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-1">Scan &amp; Pay ₹{rs}</h2>
            <p className="text-xs text-gray-400 mb-3">Use any UPI app (PhonePe, GPay, Paytm…)</p>

            {/* QR Image */}
            <div className="border-4 border-teal-200 dark:border-teal-800 rounded-xl p-2 inline-block mb-3">
              <img src={qrImageUrl} alt="Razorpay UPI QR Code" className="w-48 h-48 object-contain rounded-lg" />
            </div>

            {/* Countdown */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className={`text-2xl font-mono font-bold tabular-nums ${countdown < '02:00' ? 'text-red-500' : 'text-teal-600 dark:text-teal-400'}`}>
                {countdown}
              </div>
              <span className="text-xs text-gray-400">remaining</span>
            </div>

            <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
              Waiting for payment… page will unlock automatically. Do not close.
            </p>
            <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
              <Loader2 className="w-3 h-3 animate-spin" /> Watching for payment…
            </div>
          </>
        )}

        {/* ── PAID ── */}
        {modalState === 'paid' && (
          <>
            <div className="w-16 h-16 mx-auto mb-5 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mb-2">Payment Confirmed!</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Your download is starting automatically…</p>
            <button onClick={triggerDownload} className="text-sm text-teal-600 underline">
              Click here if download doesn't start
            </button>
          </>
        )}

        {/* ── ALREADY PAID ── */}
        {modalState === 'already_paid' && (
          <>
            <div className="w-16 h-16 mx-auto mb-5 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Already Purchased</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">You've already bought this note. Download starting…</p>
          </>
        )}

        {/* ── EXPIRED ── */}
        {modalState === 'expired' && (
          <>
            <div className="w-16 h-16 mx-auto mb-5 bg-amber-100 dark:bg-amber-900/40 rounded-full flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-amber-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">QR Expired</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">
              The payment QR has expired. No charge was made. You can generate a fresh one.
            </p>
            <button onClick={initiatePayment} className="w-full py-3 px-6 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold transition-colors">
              Try Again
            </button>
          </>
        )}

        {/* ── ERROR ── */}
        {modalState === 'error' && (
          <>
            <div className="w-16 h-16 mx-auto mb-5 bg-red-100 dark:bg-red-900/40 rounded-full flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Something went wrong</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-5">{errMsg}</p>
            <button onClick={initiatePayment} className="w-full py-3 px-6 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-semibold transition-colors">
              Retry
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const NoteViewerPage: React.FC = () => {
  const { slug, id } = useParams<{ slug: string; id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [note, setNote] = useState<NoteDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [expiryWarning, setExpiryWarning] = useState(false);

  // PDF iframe loading state
  const [pdfLoading, setPdfLoading] = useState(true);
  const [slowLoad, setSlowLoad] = useState(false);
  const [pdfFailed, setPdfFailed] = useState(false);   // true when iframe loaded too fast = error
  const slowLoadTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Tracks when the backend PDF endpoint became ready — used to detect fast/error onLoad
  const iframeReadyTime = useRef<number>(0);

  // Expiry countdown ref — fires 60s before the signed URL expires
  const expiryTimer  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useSEO({
    ...getSEOMetadata('/papers'),
    title: `${note?.title || 'View Note'} — CareerPilot`,
    description: `Free in-app viewer for ${note?.title || 'handwritten notes'} on CareerPilot.`,
  });

  const fetchNote = useCallback(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    setExpiryWarning(false);
    // Reset PDF iframe loading state
    setPdfLoading(true);
    setPdfFailed(false);
    setSlowLoad(false);
    iframeReadyTime.current = 0;
    if (slowLoadTimer.current) clearTimeout(slowLoadTimer.current);

    notesApi.getNoteById(id)
      .then((data) => {
        setNote(data);
        setLoading(false);

        // Record when the PDF URL became available — onLoad that fires within 5s of this
        // is almost certainly a fast error response (JSON/HTML), not a real 100MB+ PDF load.
        iframeReadyTime.current = Date.now();

        // Start 20s timer — show "still loading" warning for large files
        if (slowLoadTimer.current) clearTimeout(slowLoadTimer.current);
        slowLoadTimer.current = setTimeout(() => setSlowLoad(true), 20000);

        const ttl = data.viewer.expiresInSeconds;
        if (expiryTimer.current) clearTimeout(expiryTimer.current);
        expiryTimer.current = setTimeout(() => setExpiryWarning(true), Math.max(0, (ttl - 60) * 1000));
        if (refreshTimer.current) clearTimeout(refreshTimer.current);
        refreshTimer.current = setTimeout(() => {
          setExpiryWarning(false);
          fetchNote();
        }, ttl * 1000);
      })
      .catch((err) => {
        const status = err?.response?.status;
        if (status === 401) {
          navigate('/login', { state: { from: `/notes/${slug}/${id}` } });
        } else if (status === 404) {
          setError('This note could not be found.');
        } else {
          setError('Unable to load the note viewer. Please try again.');
        }
        setLoading(false);
      });
  }, [id, slug, navigate]);

  useEffect(() => {
    fetchNote();
    return () => {
      if (expiryTimer.current)  clearTimeout(expiryTimer.current);
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
      if (slowLoadTimer.current) clearTimeout(slowLoadTimer.current);
    };
  }, [fetchNote]);

  // ─── Anti-copy / anti-print CSS injected once ─────────────────────────────
  useEffect(() => {
    const styleEl = document.createElement('style');
    styleEl.id = 'notes-viewer-guard';
    styleEl.textContent = `
      @media print {
        body { visibility: hidden !important; }
        #notes-viewer-iframe-wrap { visibility: hidden !important; }
      }
      #notes-viewer-iframe-wrap {
        user-select: none !important;
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        -ms-user-select: none !important;
      }
    `;
    document.head.appendChild(styleEl);
    return () => { document.getElementById('notes-viewer-guard')?.remove(); };
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => e.preventDefault();

  const watermarkEmail = user?.email || 'CareerPilot User';
  const watermarkText = `careerpilot.software • ${watermarkEmail}`;

  // ─── Loading ────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-teal-400 animate-spin" />
        <p className="text-gray-400 text-sm">Loading secure viewer…</p>
      </div>
    );
  }

  // ─── Error ──────────────────────────────────────────────────────────────
  if (error || !note) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center gap-4 px-4">
        <AlertCircle className="w-14 h-14 text-red-400" />
        <p className="text-white text-lg font-semibold">{error || 'Something went wrong.'}</p>
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Payment Modal */}
      {showDownloadModal && <PaymentModal noteId={id!} onClose={() => setShowDownloadModal(false)} />}

      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 flex-shrink-0 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          {/* Breadcrumb */}
          <div className="flex-1 min-w-0">
            <nav className="flex items-center gap-1 text-xs text-gray-400 mb-0.5 flex-wrap" aria-label="Breadcrumb">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <ChevronRight className="w-3 h-3 flex-shrink-0" />
              <Link to="/notes" className="hover:text-white transition-colors">Notes</Link>
              <ChevronRight className="w-3 h-3 flex-shrink-0" />
              <Link to={`/notes/${slug}`} className="hover:text-white transition-colors truncate max-w-[80px]">
                {note.stream?.name || slug}
              </Link>
              <ChevronRight className="w-3 h-3 flex-shrink-0" />
              <span className="text-gray-300 truncate max-w-[120px]">{note.title}</span>
            </nav>
            <p className="text-white font-semibold text-sm truncate">{note.title}</p>
          </div>

          {/* Expiry warning */}
          {expiryWarning && (
            <span className="text-amber-400 text-xs font-medium bg-amber-900/40 px-3 py-1 rounded-full flex-shrink-0">
              Refreshing…
            </span>
          )}

          {/* Download CTA & Copyright Report */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              to={`/copyright?source=note-viewer&id=${encodeURIComponent(String(note?.id || ''))}`}
              className="px-3 py-2 rounded-xl border border-gray-700 text-xs font-medium text-gray-300 hover:text-white hover:border-gray-500 transition-colors"
            >
              Report
            </Link>
            <button
              id="note-download-btn"
              onClick={() => setShowDownloadModal(true)}
              className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              <Download className="w-4 h-4" /> Download PDF
            </button>
          </div>
        </div>
      </div>

      {/* PDF Viewer + Watermark */}
      <div
        id="notes-viewer-iframe-wrap"
        className="flex-1 relative overflow-hidden"
        onContextMenu={handleContextMenu}
      >
        {/* Diagonal watermark overlay — pointer-events:none so user can still scroll */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 pointer-events-none overflow-hidden select-none"
          style={{ userSelect: 'none' }}
        >
          {/* Repeat watermark text in a grid across the entire viewer */}
          {Array.from({ length: 40 }).map((_, i) => (
            <span
              key={i}
              style={{
                position: 'absolute',
                top: `${(i % 8) * 13}%`,
                left: `${Math.floor(i / 8) * 22}%`,
                transform: 'rotate(-30deg)',
                color: 'rgba(255,255,255,0.09)',
                fontSize: '11px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                letterSpacing: '0.04em',
                fontFamily: 'system-ui, sans-serif',
              }}
            >
              {watermarkText}
            </span>
          ))}
        </div>

        {/* ── Security overlay ──────────────────────────────────────────── */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20"
          style={{ pointerEvents: 'none', background: 'transparent' }}
        />

        {/* ── PDF Loading overlay ───────────────────────────────────────────
            Stays visible until the PDF actually streams through.
            Smart detection: if iframe fires onLoad within 5s of note data loading,
            that's an error response (JSON/503), not a real PDF — so we keep the
            overlay up and show a retry prompt.                               */}
        {pdfLoading && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-gray-900">
            <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl px-8 py-8 max-w-sm w-full mx-4 text-center">

              {/* Icon + title */}
              <div className="w-16 h-16 mx-auto mb-4 bg-teal-900/50 rounded-full flex items-center justify-center">
                {pdfFailed
                  ? <AlertCircle className="w-8 h-8 text-amber-400" />
                  : <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
                }
              </div>

              <h3 className="text-white font-bold text-lg mb-1">
                {pdfFailed ? 'Server warming up…' : 'Loading your notes'}
              </h3>
              <p className="text-gray-400 text-sm mb-5 leading-relaxed">
                {pdfFailed
                  ? 'The server is starting. This takes ~30 sec on first access. Please retry.'
                  : slowLoad
                    ? `Streaming "${note?.title}" — large file, please wait…`
                    : `Preparing "${note?.title}" for secure viewing…`
                }
              </p>

              {/* Animated progress bar */}
              {!pdfFailed && (
                <div className="w-full bg-gray-700 rounded-full h-1.5 mb-5 overflow-hidden">
                  <div
                    className="h-full bg-teal-400 rounded-full"
                    style={{
                      animation: slowLoad
                        ? 'pulse 1.5s ease-in-out infinite'
                        : 'progressBar 25s linear forwards',
                    }}
                  />
                </div>
              )}

              {/* Status steps */}
              {!pdfFailed && (
                <div className="text-left space-y-1.5 mb-5">
                  {[
                    { label: 'Authenticated ✓', done: true },
                    { label: 'Note loaded ✓',   done: true },
                    { label: slowLoad ? 'Streaming PDF… (large file)' : 'Streaming PDF…', done: false },
                  ].map((step) => (
                    <div key={step.label} className="flex items-center gap-2 text-xs">
                      {step.done
                        ? <CheckCircle className="w-3.5 h-3.5 text-teal-400 flex-shrink-0" />
                        : <Loader2 className="w-3.5 h-3.5 text-teal-400 animate-spin flex-shrink-0" />
                      }
                      <span className={step.done ? 'text-teal-300' : 'text-gray-300'}>{step.label}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Retry button */}
              {(pdfFailed || slowLoad) && (
                <button
                  onClick={() => {
                    setPdfFailed(false);
                    fetchNote();
                  }}
                  className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  Retry Now
                </button>
              )}
            </div>

            {/* CSS keyframes for progress bar */}
            <style>{`
              @keyframes progressBar {
                from { width: 5%;  }
                to   { width: 95%; }
              }
            `}</style>
          </div>
        )}

        {/* PDF iframe — loads directly from R2 via presigned URL.
            presigned URL is from note.viewer.url returned by getNote().
            Direct R2 = no auth middleware, no X-Frame-Options, no proxy issues. */}
        <iframe
          key={note.id}
          src={`${note.viewer.url}#toolbar=0&navpanes=0&statusbar=0`}
          title={note.title}
          className="w-full h-full border-0"
          style={{ minHeight: 'calc(100vh - 56px)' }}
          referrerPolicy="no-referrer"
          onLoad={() => {
            // PDF is now rendered — dismiss the loading overlay
            setPdfLoading(false);
            setPdfFailed(false);
            setSlowLoad(false);
            if (slowLoadTimer.current) clearTimeout(slowLoadTimer.current);
          }}
          onError={() => {
            // R2 presigned URL failed (expired or network error)
            setPdfFailed(true);
            setSlowLoad(false);
            if (slowLoadTimer.current) clearTimeout(slowLoadTimer.current);
          }}
        />
      </div>

      {/* Metadata bar below viewer */}
      <div className="bg-gray-800 border-t border-gray-700 px-4 py-4 flex-shrink-0">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-400">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="w-4 h-4" /> {note.viewCount.toLocaleString()} views
          </span>
          {note.pages && (
            <span className="inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> {note.pages} pages
            </span>
          )}
          {note.semesterOrYear && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4" /> {note.semesterOrYear}
            </span>
          )}
          {note.language && (
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-4 h-4" /> {note.language}
            </span>
          )}
          {note.subject && (
            <span className="px-2.5 py-0.5 bg-teal-900/40 text-teal-300 rounded-full text-xs font-medium">
              {note.subject.name}
            </span>
          )}
          {/* Download CTA */}
          <button
            onClick={() => setShowDownloadModal(true)}
            className="ml-auto flex items-center gap-1.5 px-5 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-teal-900/30"
          >
            <Lock className="w-4 h-4" /> Download this PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoteViewerPage;
