import React, { useRef } from 'react';
import { Send, Loader2, Mic, MicOff, Paperclip, X } from 'lucide-react';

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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      alert('File too large. Please upload a marksheet under 4 MB.');
      e.target.value = '';
      return;
    }

    onFileSelect(file);
    // Reset input so same file can be re-selected if needed
    e.target.value = '';
  };

  return (
    <div className="bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-4 py-4 flex-shrink-0">
      <div className="max-w-3xl mx-auto">

        {/* ── File preview badge ─────────────────────────────────────────── */}
        {selectedFile && (
          <div className="flex items-center gap-2 mb-2 px-1">
            <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg px-3 py-1.5 text-xs text-blue-700 dark:text-blue-300 max-w-xs">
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
                  className="ml-1 text-blue-400 hover:text-blue-600 dark:hover:text-blue-200 transition-colors flex-shrink-0"
                  title="Remove file"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}

        <div className="relative flex items-end gap-2">

          {/* ── Hidden file input ──────────────────────────────────────────── */}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES}
            className="hidden"
            onChange={handleFileChange}
            id="marksheet-file-input"
          />

          {/* ── Attach file button ─────────────────────────────────────────── */}
          <button
            id="attach-file-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isAnalyzingFile || !!selectedFile}
            className={`p-3.5 rounded-xl transition-all duration-200 flex-shrink-0 ${
              isLoading || isAnalyzingFile || selectedFile
                ? 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-600 cursor-not-allowed'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400'
            }`}
            title="Upload marksheet (PDF or image, max 4 MB)"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          {/* ── Textarea ───────────────────────────────────────────────────── */}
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
                  : 'Ask me anything about careers, colleges, exams, or your future...'
              }
              disabled={isLoading || isAnalyzingFile}
              maxLength={4000}
              className={`w-full resize-none rounded-2xl border bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 px-4 py-3.5 pr-4 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent focus:bg-white dark:focus:bg-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm leading-relaxed ${
                isListening
                  ? 'border-red-400 dark:border-red-500 ring-2 ring-red-200 dark:ring-red-900/30'
                  : 'border-gray-200 dark:border-gray-600'
              }`}
              rows={1}
              style={{ maxHeight: '200px', minHeight: '52px' }}
            />
          </div>

          {/* ── Voice input button ─────────────────────────────────────────── */}
          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            <button
              id="voice-input-btn"
              onClick={onMicToggle}
              disabled={!speechSupported || isLoading || isAnalyzingFile}
              className={`relative p-3.5 rounded-xl transition-all duration-200 ${
                isListening
                  ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                  : speechSupported && !isLoading && !isAnalyzingFile
                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 hover:text-gray-700 dark:hover:text-gray-200'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-300 dark:text-gray-600 cursor-not-allowed'
              }`}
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
                  <MicOff className="w-5 h-5 relative z-10" />
                  <span className="absolute inset-0 rounded-xl bg-red-400 animate-ping opacity-40" />
                </>
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>

            {/* Language toggle */}
            {speechSupported && (
              <div className="flex rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                <button
                  onClick={() => onLangChange('en-IN')}
                  className={`px-1.5 py-0.5 text-[9px] font-bold transition-colors ${
                    voiceLang === 'en-IN'
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-50 dark:bg-gray-700 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                  title="English voice input"
                >
                  EN
                </button>
                <button
                  onClick={() => onLangChange('hi-IN')}
                  className={`px-1.5 py-0.5 text-[9px] font-bold transition-colors ${
                    voiceLang === 'hi-IN'
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-50 dark:bg-gray-700 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                  title="Hindi voice input"
                >
                  HI
                </button>
              </div>
            )}
          </div>

          {/* ── Send button ────────────────────────────────────────────────── */}
          <button
            id="send-message-btn"
            onClick={onSend}
            disabled={(!value.trim() && !selectedFile) || isLoading || isAnalyzingFile}
            className={`p-3.5 rounded-xl transition-all duration-200 flex-shrink-0 ${
              (value.trim() || selectedFile) && !isLoading && !isAnalyzingFile
                ? 'bg-gradient-to-r from-primary-600 to-blue-600 text-white hover:shadow-lg hover:shadow-primary-500/30 active:scale-95'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
            }`}
            title="Send (Enter)"
          >
            {isLoading || isAnalyzingFile ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        <p className="text-[11px] text-gray-400 dark:text-gray-500 text-center mt-3">
          Press{' '}
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-500 dark:text-gray-400 font-mono text-[10px]">
            Enter
          </kbd>{' '}
          to send &nbsp;·&nbsp;
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-gray-500 dark:text-gray-400 font-mono text-[10px]">
            Shift+Enter
          </kbd>{' '}
          for new line &nbsp;·&nbsp; 🎤 Voice supports Hindi &amp; English &nbsp;·&nbsp; 📎 Upload
          marksheet
        </p>
      </div>
    </div>
  );
};

export default ComposerBar;
