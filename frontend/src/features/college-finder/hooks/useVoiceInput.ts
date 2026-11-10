/**
 * College Finder — Voice Input & Speech Synthesis Hook (Phase 12 Task 7)
 *
 * Implements:
 *   • Speech-to-Text via Web Speech API (SpeechRecognition / webkitSpeechRecognition).
 *   • Locale mapping matching student selected language (hi-IN, ta-IN, etc.).
 *   • Graceful fallback handling with clear notification when unsupported in browser.
 *   • Optional Text-to-Speech (TTS) read-aloud using window.speechSynthesis.
 */

import { useState, useEffect, useCallback, useRef } from 'react';

export interface UseVoiceInputOptions {
  locale?: string; // e.g. 'hi-IN', 'en-IN'
  onTranscript?: (transcript: string) => void;
  onError?: (errorMessage: string) => void;
}

export function useVoiceInput(options: UseVoiceInputOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      setIsSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = options.locale || 'en-IN';

      rec.onresult = (event: any) => {
        let finalStr = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalStr += event.results[i][0].transcript;
          }
        }
        if (finalStr) {
          setTranscript(finalStr);
          options.onTranscript?.(finalStr);
        }
      };

      rec.onerror = (event: any) => {
        const err = event.error || 'Speech recognition error';
        setErrorMessage(err);
        setIsListening(false);
        options.onError?.(err);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    } else {
      setIsSupported(false);
      setErrorMessage(
        'Voice input is not supported in this browser. Please use Chrome, Edge, or type your query.',
      );
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [options.locale]);

  const startListening = useCallback(() => {
    setErrorMessage(null);
    setTranscript('');
    if (!isSupported || !recognitionRef.current) {
      setErrorMessage(
        'Voice input is not supported in this browser. Please use Chrome, Edge, or type your query.',
      );
      return;
    }
    try {
      recognitionRef.current.lang = options.locale || 'en-IN';
      recognitionRef.current.start();
      setIsListening(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to start microphone');
      setIsListening(false);
    }
  }, [isSupported, options.locale]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
    }
  }, [isListening]);

  // Optional spoken response (TTS)
  const speakText = useCallback(
    (text: string, locale: string = 'en-IN') => {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel(); // stop any active speech

      const cleanText = text.replace(/[*#_`]/g, '').slice(0, 500); // cap length
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = locale;
      utterance.rate = 1.0;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [],
  );

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    isListening,
    isSpeaking,
    transcript,
    isSupported,
    errorMessage,
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
  };
}
