import React, { useRef, useState } from 'react';
import { Send, Loader2, Mic, MicOff, Paperclip, X, Camera } from 'lucide-react';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface ComposerBarProps {
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  isLoading: boolean;
  isListening: boolean;
  voiceLang: 'en-IN' | 'hi-IN';
  speechSupported: boolean;
  /** File currently selected (null = none) */
  selectedFile: File | null;
  /** True while the file is being analyzed by Gemini Vision */
  isAnalyzingFile: boolean;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onMicToggle: () => void;
  onLangChange: (lang: 'en-IN' | 'hi-IN') => void;
  /** Called with the selected File when the user picks one */
  onFileSelect: (file: File) => void;
  /** Called when the user removes the selected file */
  onFileClear: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

const ACCEPTED_TYPES = '.pdf,.jpg,.jpeg,.png,.webp';
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB

const ComposerBar: React.FC<ComposerBarProps> = ({
  inputRef,
  value,
  isLoading,
  isListening,
  voiceLang,
  speechSupported,
  selectedFile,
  isAnalyzingFile,
  onChange,
  onSend,
  onKeyDown,
  onMicToggle,
  onLangChange,
  onFileSelect,
  onFileClear,
}) => {
  const fileInputRef    = useRef<HTMLInputElement>(null); // generic file picker
  const cameraInputRef  = useRef<HTMLInputElement>(null); // camera direct capture

  // 7A — Mobile upload sheet: show when user taps the paperclip
  const [showUploadSheet, setShowUploadSheet] = useState(false);
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      alert('File too large. Please upload a marksheet under 4 MB.');
      e.target.value = '';
      return;
    }

    onFileSelect(file);
    e.target.value = ''; // reset so same file can be re-selected
    setShowUploadSheet(false);
  };

  const handleAttachClick = () => {
    if (isMobile) {
      // On mobile: show the two-option sheet
      setShowUploadSheet(true);
    } else {
      // On desktop: open file picker directly
      fileInputRef.current?.click();
    }
  };

  return (
    <div
      className="flex-shrink-0 px-4 py-4"
      style={{
        background: '#111111',
        borderTop: '1px solid #1e1e1e',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
      }}
    >
      <div className="max-w-2xl mx-auto">

        {/* ── File preview badge ─────────────────────────────────────────────── */}
        {selectedFile && (
          <div
            className="flex gap-2 mb-3 px-1 overflow-x-auto pb-1"
            style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
          >
            <div
              className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs max-w-xs"
              style={{ background: '#1e2a3a', border: '1px solid #2a3a4a', color: '#93c5fd' }}
            >
              {isAnalyzingFile ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
              ) : (
                <Paperclip className="w-3.5 h-3.5 flex-shrink-0" />
              )}
              <span className="truncate font-medium">
                {isAnalyzingFile ? 'Analyzing...' : selectedFile.name}
              </span>
              {!isAnalyzingFile && (
                <button
                  onClick={onFileClear}
                  className="ml-1 transition-colors flex-shrink-0"
                  style={{ color: '#60a5fa' }}
                  title="Remove file"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Main input row wrapped in a dark rounded card */}
        <div
          className="relative flex items-end gap-1"
          style={{
            background: '#1a1a1a',
            border: '1px solid #2a2a2a',
            borderRadius: '16px',
            padding: '6px 8px 6px 12px',
          }}
        >

          {/* ── Hidden inputs (7A) ──────────────────────────────────────────── */}
          {/* Generic file picker — desktop + iOS fallback */}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            className="hidden"
            onChange={handleFileChange}
            id="marksheet-file-input"
          />
          {/* Camera capture — opens native camera on Android/iOS */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
            id="marksheet-camera-input"
          />

          {/* Attach file button */}
          <div className="relative">
            <button
              id="attach-file-btn"
              type="button"
              onClick={handleAttachClick}
              disabled={isLoading || isAnalyzingFile || !!selectedFile}
              className="p-2 rounded-lg transition-all duration-200 flex-shrink-0 touch-manipulation min-h-[36px] min-w-[36px] flex items-center justify-center"
              style={{
                color: isLoading || isAnalyzingFile || selectedFile ? '#333' : '#555',
              }}
              title="Upload marksheet (PDF or image, max 4 MB)"
            >
              <Paperclip className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
            </button>

            {/* ── Mobile upload sheet (7A) ─────────────────────────────── */}
            {showUploadSheet && (
              <>
                {/* Backdrop */}
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowUploadSheet(false)}
                />
                {/* Sheet */}
                <div className="absolute bottom-full mb-2 left-0 z-50 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border dark:border-gray-700 border-gray-100 dark:border-gray-700 overflow-hidden w-52">
                  <p className="px-4 pt-3 pb-2 text-[11px] font-semibold text-gray-400 dark:text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Upload Marksheet
                  </p>
                  {/* Take Photo */}
                  <button
                    onClick={() => { cameraInputRef.current?.click(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors touch-manipulation"
                  >
                    <span className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center flex-shrink-0">
                      <Camera className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                    </span>
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">📷 Take Photo</p>
                      <p className="text-[11px] text-gray-400">Opens camera</p>
                    </div>
                  </button>
                  {/* Choose File */}
                  <button
                    onClick={() => { fileInputRef.current?.click(); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors touch-manipulation"
                  >
                    <span className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center flex-shrink-0">
                      <Paperclip className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </span>
                    <div className="text-left">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200">📁 Choose File</p>
                      <p className="text-[11px] text-gray-400">PDF, JPG, PNG</p>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Textarea */}
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              id="chat-input"
              value={value}
              onChange={onChange}
              onKeyDown={onKeyDown}
              placeholder={
                isListening
                  ? 'Listening... speak now'
                  : isAnalyzingFile
                  ? 'Analyzing your marksheet...'
                  : 'How can I help you today?'
              }
              disabled={isLoading || isAnalyzingFile}
              maxLength={4000}
              className="w-full resize-none focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed text-base leading-relaxed"
              style={{
                background: 'transparent',
                color: '#e5e5e5',
                caretColor: '#a78bfa',
                minHeight: 28,
                maxHeight: 200,
                padding: '4px 0',
              }}
              rows={1}
            />
          </div>

          {/* Voice + send row */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              id="voice-input-btn"
              onClick={onMicToggle}
              disabled={!speechSupported || isLoading || isAnalyzingFile}
              className="p-2 rounded-lg transition-all duration-200 touch-manipulation min-h-[36px] min-w-[36px] flex items-center justify-center relative"
              style={{
                background: isListening ? '#ef4444' : 'transparent',
                color: isListening ? '#fff' : speechSupported && !isLoading ? '#555' : '#333',
              }}
              title={
                !speechSupported
                  ? 'Voice input works best on Chrome'
                  : isListening
                  ? 'Stop listening'
                  : `Voice input (${voiceLang === 'hi-IN' ? 'Hindi' : 'English'})`
              }
            >
              {isListening ? (
                <>
                  <MicOff className="w-4.5 h-4.5 relative z-10" style={{ width: 18, height: 18 }} />
                  <span className="absolute inset-0 rounded-lg bg-red-400 animate-ping opacity-40" />
                </>
              ) : (
                <Mic style={{ width: 18, height: 18 }} />
              )}
            </button>

            {/* Send button */}
            <button
              id="send-message-btn"
              onClick={onSend}
              disabled={(!value.trim() && !selectedFile) || isLoading || isAnalyzingFile}
              className="p-2 rounded-lg transition-all duration-200 flex-shrink-0 touch-manipulation min-h-[36px] min-w-[36px] flex items-center justify-center active:scale-95"
              style={{
                background:
                  (value.trim() || selectedFile) && !isLoading && !isAnalyzingFile
                    ? 'linear-gradient(135deg, #7c3aed, #4f46e5)'
                    : '#222',
                color:
                  (value.trim() || selectedFile) && !isLoading && !isAnalyzingFile
                    ? '#fff'
                    : '#444',
              }}
              title="Send (Enter)"
            >
              {isLoading || isAnalyzingFile ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send style={{ width: 16, height: 16 }} />
              )}
            </button>
          </div>
        </div>

        <p className="text-[11px] text-center mt-2.5 hidden md:block" style={{ color: '#333' }}>
          Press{' '}
          <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono" style={{ background: '#1e1e1e', color: '#555' }}>Enter</kbd>{' '}
          to send &nbsp;·&nbsp;
          <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono" style={{ background: '#1e1e1e', color: '#555' }}>Shift+Enter</kbd>{' '}
          for new line &nbsp;·&nbsp; 🎤 Hindi &amp; English &nbsp;·&nbsp; 📎 Upload marksheet
        </p>
      </div>
    </div>
  );
};

export default ComposerBar;
