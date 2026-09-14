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
  selectedFile: File | null;
  isAnalyzingFile: boolean;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onMicToggle: () => void;
  onLangChange: (lang: 'en-IN' | 'hi-IN') => void;
  onFileSelect: (file: File) => void;
  onFileClear: () => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ACCEPTED_TYPES = '.pdf,.jpg,.jpeg,.png,.webp';
const MAX_FILE_BYTES = 4 * 1024 * 1024;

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
        paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
        paddingTop: '0.5rem',
      }}
    >
      <div className="max-w-3xl mx-auto px-4">

        {/* ── File preview badge ──────────────────────────────────────── */}
        {selectedFile && (
          <div className="flex gap-2 mb-2 px-1">
            <div
              className="flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs"
              style={{
                background: 'rgba(14,165,233,0.1)',
                border: '1px solid rgba(14,165,233,0.2)',
                color: '#7dd3fc',
              }}
            >
              {isAnalyzingFile ? (
                <Loader2 className="w-3 h-3 animate-spin flex-shrink-0" />
              ) : (
                <Paperclip className="w-3 h-3 flex-shrink-0" />
              )}
              <span className="truncate font-medium max-w-[200px]">
                {isAnalyzingFile ? 'Analyzing…' : selectedFile.name}
              </span>
              {!isAnalyzingFile && (
                <button onClick={onFileClear} className="ml-1 flex-shrink-0 opacity-60 hover:opacity-100 transition-opacity" title="Remove file">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── Main composer card — ChatGPT style ─────────────────────── */}
        {/*
          Design: single unified rounded card
          - Text area fills the top section
          - Action row sits at the bottom inside the same card
          - No split/disconnected feel
        */}
        <div
          style={{
            background: '#2f2f2f',
            borderRadius: '1rem',
            border: `1px solid ${isFocused ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.08)'}`,
            boxShadow: isFocused
              ? '0 0 0 2px rgba(255,255,255,0.06)'
              : 'none',
            transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
          }}
        >
          {/* ── Textarea row ───────────────────────────────────────────── */}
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
                ? '🎤 Listening…'
                : isAnalyzingFile
                ? 'Analyzing your marksheet…'
                : 'Ask me about colleges, exams, careers…'
            }
            disabled={isLoading || isAnalyzingFile}
            maxLength={4000}
            rows={1}
            className="w-full resize-none focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: 'transparent',
              color: '#ececec',
              caretColor: '#a78bfa',
              padding: '14px 16px 0px 16px',
              minHeight: 28,
              maxHeight: 200,
              fontSize: 15,
              lineHeight: '1.6',
              fontFamily: 'inherit',
              display: 'block',
              overflowY: 'auto',
            }}
            onInput={(e) => {
              const t = e.target as HTMLTextAreaElement;
              t.style.height = 'auto';
              t.style.height = Math.min(t.scrollHeight, 200) + 'px';
            }}
          />

          {/* ── Bottom action row ──────────────────────────────────────── */}
          <div className="flex items-center justify-between px-3 pb-3 pt-2">

            {/* Left: attach + mic */}
            <div className="flex items-center gap-0.5">

              {/* Hidden file inputs */}
              <input ref={fileInputRef} type="file" accept={ACCEPTED_TYPES} className="hidden" onChange={handleFileChange} id="marksheet-file-input" />
              <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} id="marksheet-camera-input" />

              {/* Attach button */}
              <div className="relative">
                <button
                  id="attach-file-btn"
                  type="button"
                  onClick={handleAttachClick}
                  disabled={isLoading || isAnalyzingFile || !!selectedFile}
                  className="flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-150 touch-manipulation"
                  style={{ color: selectedFile || isLoading ? '#4b5563' : '#8e8ea0' }}
                  onMouseEnter={(e) => { if (!selectedFile && !isLoading) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                  title="Upload marksheet (PDF or image)"
                >
                  <Paperclip style={{ width: 16, height: 16 }} />
                </button>

                {/* Mobile upload popover */}
                {showUploadSheet && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowUploadSheet(false)} />
                    <div
                      className="absolute bottom-full mb-2 left-0 z-50 rounded-2xl shadow-2xl overflow-hidden w-52"
                      style={{ background: '#3a3a3a', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                      <p className="px-4 pt-3 pb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#6b7280' }}>
                        Upload Marksheet
                      </p>
                      <button
                        onClick={() => cameraInputRef.current?.click()}
                        className="w-full flex items-center gap-3 px-4 py-3 transition-colors touch-manipulation"
                        style={{ background: 'transparent' }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(124,58,237,0.2)' }}>
                          <Camera className="w-4 h-4" style={{ color: '#a78bfa' }} />
                        </span>
                        <div className="text-left">
                          <p className="text-sm font-medium" style={{ color: '#e5e7eb' }}>Take Photo</p>
                          <p className="text-[11px]" style={{ color: '#6b7280' }}>Opens camera</p>
                        </div>
                      </button>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center gap-3 px-4 py-3 transition-colors touch-manipulation"
                        style={{ background: 'transparent' }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(14,165,233,0.2)' }}>
                          <Paperclip className="w-4 h-4" style={{ color: '#38bdf8' }} />
                        </span>
                        <div className="text-left">
                          <p className="text-sm font-medium" style={{ color: '#e5e7eb' }}>Choose File</p>
                          <p className="text-[11px]" style={{ color: '#6b7280' }}>PDF, JPG, PNG</p>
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
                className="flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-150 touch-manipulation relative"
                style={{
                  background: isListening ? 'rgba(239,68,68,0.15)' : 'transparent',
                  color: isListening ? '#f87171' : speechSupported && !isLoading ? '#8e8ea0' : '#4b5563',
                }}
                onMouseEnter={(e) => { if (!isListening) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.07)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = isListening ? 'rgba(239,68,68,0.15)' : 'transparent'; }}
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
                    <MicOff style={{ width: 15, height: 15 }} className="relative z-10" />
                    <span className="absolute inset-0 rounded-lg bg-red-400 animate-ping opacity-20" />
                  </>
                ) : (
                  <Mic style={{ width: 15, height: 15 }} />
                )}
              </button>
            </div>

            {/* Right: char count + send */}
            <div className="flex items-center gap-2">
              {value.length > 3000 && (
                <span
                  className="text-[11px] tabular-nums"
                  style={{ color: value.length > 3800 ? '#f87171' : '#6b7280' }}
                >
                  {4000 - value.length}
                </span>
              )}

              {/* Send button — exactly like ChatGPT */}
              <button
                id="send-message-btn"
                onClick={onSend}
                disabled={!canSend}
                className="flex items-center justify-center transition-all duration-150 touch-manipulation active:scale-90"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '0.5rem',
                  background: canSend ? '#ececec' : 'rgba(255,255,255,0.1)',
                  color: canSend ? '#0d0d0d' : '#4b5563',
                  flexShrink: 0,
                }}
                title="Send (Enter)"
              >
                {isLoading || isAnalyzingFile ? (
                  <Loader2 style={{ width: 16, height: 16 }} className="animate-spin" />
                ) : (
                  <ArrowUp style={{ width: 16, height: 16, strokeWidth: 2.5 }} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ── Hint bar (desktop only) ─────────────────────────────────── */}
        <div className="hidden md:flex items-center justify-center gap-4 mt-2">
          <span className="text-[11px]" style={{ color: '#4b5563' }}>
            <kbd className="font-mono font-medium" style={{ color: '#6b7280' }}>Enter</kbd>
            <span className="ml-1">to send</span>
          </span>
          <span className="text-[11px]" style={{ color: '#4b5563' }}>
            <kbd className="font-mono font-medium" style={{ color: '#6b7280' }}>Shift+Enter</kbd>
            <span className="ml-1">for new line</span>
          </span>
          <span className="text-[11px]" style={{ color: '#4b5563' }}>🎤 Hindi & English</span>
        </div>
      </div>
    </div>
  );
};

export default ComposerBar;
