import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Languages } from 'lucide-react';
import toast from 'react-hot-toast';

interface VoiceInputButtonProps {
  onTranscript: (transcript: string) => void;
  className?: string;
  defaultLang?: 'en-IN' | 'hi-IN';
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  className = '',
  defaultLang = 'en-IN',
}) => {
  const [isListening, setIsListening] = useState(false);
  const [lang, setLang] = useState<'en-IN' | 'hi-IN'>(defaultLang);
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const hasSpeech = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
      setSupported(hasSpeech);
    }
  }, []);

  const toggleListening = () => {
    if (!supported) {
      toast.error('Voice input is not supported in this browser. Try Google Chrome.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognition.onerror = (e: any) => {
        setIsListening(false);
        recognitionRef.current = null;
        if (e.error !== 'no-speech' && e.error !== 'aborted') {
          toast.error('Voice input error. Please try typing.');
        }
      };

      recognition.onresult = (event: any) => {
        const text = Array.from(event.results)
          .map((r: any) => r[0].transcript)
          .join('');
        onTranscript(text);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setIsListening(false);
      toast.error('Could not activate microphone.');
    }
  };

  const toggleLang = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextLang = lang === 'en-IN' ? 'hi-IN' : 'en-IN';
    setLang(nextLang);
    toast.success(`Voice set to ${nextLang === 'en-IN' ? 'Indian English / Hinglish' : 'Hindi'}`);
  };

  if (!supported) {
    return null;
  }

  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      <button
        type="button"
        onClick={toggleListening}
        aria-label={isListening ? 'Stop listening' : 'Start voice search (Hinglish/English)'}
        title={isListening ? 'Listening... click to stop' : 'Voice input (English/Hinglish)'}
        className={`p-2 rounded-xl transition-all relative ${
          isListening
            ? 'bg-rose-500 text-white animate-pulse shadow-md ring-2 ring-rose-400'
            : 'text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-700'
        }`}
      >
        {isListening ? (
          <Mic className="w-4 h-4 animate-bounce" aria-hidden="true" />
        ) : (
          <Mic className="w-4 h-4" aria-hidden="true" />
        )}
      </button>

      {/* Language Toggle */}
      <button
        type="button"
        onClick={toggleLang}
        title={`Current voice: ${lang === 'en-IN' ? 'Hinglish / English' : 'Hindi'}. Click to toggle.`}
        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-750 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors uppercase"
      >
        {lang === 'en-IN' ? 'Hinglish' : 'हिन्दी'}
      </button>
    </div>
  );
};
