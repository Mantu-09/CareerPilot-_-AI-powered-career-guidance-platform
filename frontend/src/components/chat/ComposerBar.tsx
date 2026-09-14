import React, { useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Paperclip, X, Camera, ArrowUp } from 'lucide-react';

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

// ─── Constants ────────────────────────────────────────────────────────────────

const ACCEPTED_TYPES = '.pdf,.jpg,.jpeg,.png,.webp';
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB

// ─── Component ────────────────────────────────────────────────────────────────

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
  const fileInputRef   = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [showUploadSheet, setShowUploadSheet] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

  const canSend = (value.trim() || !!selectedFile) && !isLoading && !isAnalyzingFile;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      alert('File too large. Please upload a marksheet under 4 MB.');
      e.target.value = '';
      return;
    }
    onFileSelect(file);
    e.target.value = '';
    setShowUploadSheet(false);
  };

  const handleAttachClick = () => {
    if (isMobile) {
      setShowUploadSheet(true);
    } else {
      fileInputRef.current?.click();
    }
  };

  return (
    <div
      className="flex-shrink-0 w-full"
      style={{
        background: 'transparent',
        paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
      }}
    >
      <div className="max-w-3xl mx-auto px-4 pb-3">

        {/* ── File preview badge ─────────────────────────────────────────────── */}
        {selectedFile && (
          <div className="flex gap-2 mb-2 px-1">
            <div
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs"
              style={{
                background: 'rgba(14,165,233,0.1)',
                border: '1px solid rgba(14,165,233,0.25)',
                color: '#93c5fd',
              }}
            >
              {isAnalyzingFile ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
              ) : (
                <Paperclip className="w-3.5 h-3.5 flex-shrink-0" />
              )}
              <span className="truncate font-medium max-w-[200px]">
                {isAnalyzingFile ? 'Analyzing marksheet…' : selectedFile.name}
              </span>
              {!isAnalyzingFile && (
                <button
                  onClick={onFileClear}
                  className="ml-1 flex-shrink-0 hover:text-white transition-colors"
                  title="Remove file"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── Main composer card ─────────────────────────────────────────────── */}
        <div
          style={{
            background: '#1c1c1e',
            borderRadius: '20px',
            border: `1px solid ${isFocused ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.08)'}`,
            boxShadow: isFocused
              ? '0 0 0 3px rgba(124,58,237,0.12), 0 8px 32px rgba(0,0,0,0.4)'
              : '0 4px 24px rgba(0,0,0,0.3)',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          }}
        >
          {/* Top row: textarea */}
          <div className="flex items-start gap-2 px-4 pt-3.5 pb-1">
            {/* Textarea */}
            <div className="flex-1">
              <textarea
                ref={inputRef}
                id="chat-input"
                value={value}
                onChange={onChange}
                onKeyDown={onKeyDown}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder={
                  isListening
                    ? '🎤 Listening… speak now'
                    : isAnalyzingFile
                    ? 'Analyzing your marksheet…'
                    : 'Ask me about colleges, exams, careers…'
                }
                disabled={isLoading || isAnalyzingFile}
                maxLength={4000}
                className="w-full resize-none focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed text-[15px] leading-relaxed"
                style={{
                  background: 'transparent',
                  color: '#f3f4f6',
                  caretColor: '#a78bfa',
                  minHeight: 28,
                  maxHeight: 220,
                  padding: 0,
                  fontFamily: 'inherit',
                }}
                rows={1}
                onInput={(e) => {
                  // Auto-grow
                  const t = e.target as HTMLTextAreaElement;
                  t.style.height = 'auto';
                  t.style.height = Math.min(t.scrollHeight, 220) + 'px';
                }}
              />
            </div>
          </div>

          {/* Bottom action row */}
          <div className="flex items-center justify-between px-3 pb-3 pt-1">
            {/* Left actions */}
            <div className="flex items-center gap-1">
              {/* Hidden file inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_TYPES}
                className="hidden"
                onChange={handleFileChange}
                id="marksheet-file-input"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileChange}
                id="marksheet-camera-input"
              />

              {/* Attach button */}
              <div className="relative">
                <button
                  id="attach-file-btn"
                  type="button"
                  onClick={handleAttachClick}
                  disabled={isLoading || isAnalyzingFile || !!selectedFile}
                  className="flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 touch-manipulation"
                  style={{
                    color: selectedFile || isLoading ? '#374151' : '#6b7280',
                    background: 'transparent',
                  }}
                  title="Upload marksheet (PDF or image)"
                >
                  <Paperclip style={{ width: 16, height: 16 }} />
                </button>

                {/* Mobile upload sheet */}
                {showUploadSheet && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowUploadSheet(false)} />
                    <div
                      className="absolute bottom-full mb-2 left-0 z-50 rounded-2xl shadow-2xl overflow-hidden w-52"
                      style={{
                        background: '#1c1c1e',
                        border: '1px solid rgba(255,255,255,0.1)',
                      }}
                    >
                      <p className="px-4 pt-3 pb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#4b5563' }}>
                        Upload Marksheet
                      </p>
                      <button
                        onClick={() => cameraInputRef.current?.click()}
                        className="w-full flex items-center gap-3 px-4 py-3 transition-colors touch-manipulation"
                        style={{ background: 'transparent' }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(124,58,237,0.15)' }}>
                          <Camera className="w-4 h-4" style={{ color: '#a78bfa' }} />
                        </span>
                        <div className="text-left">
                          <p className="text-sm font-medium" style={{ color: '#e5e7eb' }}>Take Photo</p>
                          <p className="text-[11px]" style={{ color: '#4b5563' }}>Opens camera</p>
                        </div>
                      </button>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center gap-3 px-4 py-3 transition-colors touch-manipulation"
                        style={{ background: 'transparent' }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(14,165,233,0.15)' }}>
                          <Paperclip className="w-4 h-4" style={{ color: '#38bdf8' }} />
                        </span>
                        <div className="text-left">
                          <p className="text-sm font-medium" style={{ color: '#e5e7eb' }}>Choose File</p>
                          <p className="text-[11px]" style={{ color: '#4b5563' }}>PDF, JPG, PNG</p>
                        </div>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Mic button */}
              <button
                id="voice-input-btn"
                onClick={onMicToggle}
                disabled={!speechSupported || isLoading || isAnalyzingFile}
                className="flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 touch-manipulation relative"
                style={{
                  background: isListening ? '#ef4444' : 'transparent',
                  color: isListening ? '#fff' : speechSupported && !isLoading ? '#6b7280' : '#374151',
                }}
                title={
                  !speechSupported
                    ? 'Voice works best on Chrome'
                    : isListening
                    ? 'Stop listening'
                    : `Voice input (${voiceLang === 'hi-IN' ? 'Hindi' : 'English'})`
                }
              >
                {isListening ? (
                  <>
                    <MicOff style={{ width: 16, height: 16 }} className="relative z-10" />
                    <span className="absolute inset-0 rounded-lg bg-red-400 animate-ping opacity-30" />
                  </>
                ) : (
                  <Mic style={{ width: 16, height: 16 }} />
                )}
              </button>
            </div>

            {/* Right: character count + send button */}
            <div className="flex items-center gap-2">
              {value.length > 3000 && (
                <span
                  className="text-[11px] tabular-nums"
                  style={{ color: value.length > 3800 ? '#f87171' : '#4b5563' }}
                >
                  {4000 - value.length}
                </span>
              )}

              {/* Send button */}
              <button
                id="send-message-btn"
                onClick={onSend}
                disabled={!canSend}
                className="flex items-center justify-center w-8 h-8 rounded-xl transition-all duration-200 touch-manipulation active:scale-90"
                style={{
                  background: canSend
                    ? 'linear-gradient(135deg, #7c3aed, #4f46e5)'
                    : 'rgba(255,255,255,0.06)',
                  color: canSend ? '#fff' : '#374151',
                  boxShadow: canSend ? '0 0 16px rgba(124,58,237,0.4)' : 'none',
                  transform: 'none',
                }}
                title="Send (Enter)"
              >
                {isLoading || isAnalyzingFile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowUp style={{ width: 16, height: 16, strokeWidth: 2.5 }} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ── Hint bar ──────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-center gap-3 mt-2.5 hidden md:flex">
          {[
            { kbd: 'Enter', label: 'send' },
            { kbd: 'Shift+Enter', label: 'new line' },
          ].map(({ kbd, label }) => (
            <span key={kbd} className="flex items-center gap-1 text-[11px]" style={{ color: '#2d2d2d' }}>
              <kbd
                className="px-1.5 py-0.5 rounded text-[10px] font-mono"
                style={{ background: '#1c1c1e', color: '#3d3d3d', border: '1px solid #2a2a2a' }}
              >
                {kbd}
              </kbd>
              {label}
            </span>
          ))}
          <span className="text-[11px]" style={{ color: '#2d2d2d' }}>🎤 Hindi & English</span>
          <span className="text-[11px]" style={{ color: '#2d2d2d' }}>📎 Upload marksheet</span>
        </div>
      </div>
    </div>
  );
};

export default ComposerBar;
