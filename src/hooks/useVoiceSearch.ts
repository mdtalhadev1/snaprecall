import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionResultItem {
  transcript: string;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: SpeechRecognitionResultItem;
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export interface UseVoiceSearchOptions {
  onTranscript: (text: string, isFinal: boolean) => void;
  lang?: string;
}

/**
 * Siri / Google-style on-device / browser Voice Search hook (Web Speech API).
 * Zero API keys, $0 cost, streams live interim & final transcripts directly into Search.
 */
export function useVoiceSearch({ onTranscript, lang = 'en-US' }: UseVoiceSearchOptions) {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const isSupported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors on unmount
      }
    };
  }, []);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    setIsListening(false);
  }, []);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError('Voice search is supported in Chrome, Edge, and Safari.');
      return;
    }

    setError(null);
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let fullText = '';
      let isFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        fullText += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      onTranscriptRef.current(fullText.trim(), isFinal);
    };

    recognition.onerror = (e) => {
      let msg: string | null = null;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        msg = 'Microphone permission denied. Allow mic in browser settings.';
      } else if (e.error === 'audio-capture') {
        msg = 'No microphone detected on this device.';
      } else if (e.error === 'network') {
        msg = 'Voice API blocked (Brave disables Web Speech). Works in Chrome, Edge & Android.';
      } else if (e.error !== 'aborted' && e.error !== 'no-speech') {
        msg = `Voice error (${e.error ?? 'unknown'}). Try Chrome or Edge.`;
      }
      if (msg) {
        setError(msg);
        window.setTimeout(() => setError(null), 5500);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  }, [isListening, lang, stopListening]);

  return {
    isSupported,
    isListening,
    error,
    toggleListening,
    stopListening,
  };
}
