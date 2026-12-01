const FILLER_REGEX = /\b(um+|uh+|er+|ah+|like|actually|basically|you know|kind of|sort of)\b/gi;

const SpeechRecognitionCtor =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition || null
    : null;

const hasSpeechSynthesis =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof window.SpeechSynthesisUtterance === 'function';

export const getVoiceCapabilities = () => ({
  ttsSupported: hasSpeechSynthesis,
  sttSupported: Boolean(SpeechRecognitionCtor),
});

export const computeSpeechMetrics = (text, durationSec = null) => {
  const cleaned = String(text || '').trim();
  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const fillerMatches = cleaned.match(FILLER_REGEX);
  const fillerWordCount = fillerMatches ? fillerMatches.length : 0;

  let wordsPerMinute = null;
  if (typeof durationSec === 'number' && Number.isFinite(durationSec) && durationSec > 0 && wordCount > 0) {
    wordsPerMinute = Math.round((wordCount / durationSec) * 60);
  }

  return {
    wordCount,
    fillerWordCount,
    wordsPerMinute,
  };
};

// ==================== BROWSER TEXT-TO-SPEECH (TTS) ====================
export const getAvailableVoices = () => {
  if (!hasSpeechSynthesis) return [];
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
};

export const stopSpeaking = () => {
  if (hasSpeechSynthesis) {
    window.speechSynthesis.cancel();
  }
};

export const speakText = (text, { voiceURI = '', rate = 1.0, onStart, onEnd, onError } = {}) => {
  if (!hasSpeechSynthesis) {
    if (onError) onError('Text-to-Speech is not supported in this browser.');
    return false;
  }

  const trimmed = String(text || '').trim();
  if (!trimmed) return false;

  window.speechSynthesis.cancel();

  const utterance = new window.SpeechSynthesisUtterance(trimmed);
  utterance.lang = 'en-US';
  utterance.rate = Number.isFinite(Number(rate)) ? Number(rate) : 1.0;

  if (voiceURI) {
    const selected = window.speechSynthesis.getVoices().find((v) => v.voiceURI === voiceURI);
    if (selected) {
      utterance.voice = selected;
    }
  }

  utterance.onstart = () => {
    if (onStart) onStart();
  };
  utterance.onend = () => {
    if (onEnd) onEnd();
  };
  utterance.onerror = (event) => {
    if (onError) onError(event.error || 'Speech synthesis interrupted.');
  };

  window.speechSynthesis.speak(utterance);
  return true;
};

// ==================== BROWSER SPEECH RECOGNITION (STT) ====================
export class BrowserSpeechRecognizer {
  constructor({ onStart, onStop, onFinalChunk, onInterim, onError } = {}) {
    this.onStart = onStart;
    this.onStop = onStop;
    this.onFinalChunk = onFinalChunk;
    this.onInterim = onInterim;
    this.onError = onError;
    this.recognition = null;
    this.isListening = false;
    this.shouldKeepListening = false;
    this.startedAtMs = null;
    this.accumulatedSec = 0;
  }

  isSupported() {
    return Boolean(SpeechRecognitionCtor);
  }

  start(language = 'en-US') {
    if (!SpeechRecognitionCtor) {
      if (this.onError) {
        this.onError(
          'Browser Speech Recognition is not supported here. Use Chrome or Edge for voice input, or type your answer manually below.'
        );
      }
      return false;
    }

    if (this.isListening) {
      return true;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      this.isListening = true;
      this.startedAtMs = Date.now();
      if (this.onStart) this.onStart();
    };

    recognition.onresult = (event) => {
      let interim = '';
      let finalChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalChunk += `${transcript} `;
        } else {
          interim += transcript;
        }
      }

      if (finalChunk.trim() && this.onFinalChunk) {
        this.onFinalChunk(finalChunk.trim());
      }
      if (this.onInterim) {
        this.onInterim(interim.trim());
      }
    };

    recognition.onerror = (event) => {
      const code = event.error || 'unknown';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        this.shouldKeepListening = false;
        if (this.onError) {
          this.onError('Microphone permission was denied. Allow mic access in browser settings or type your answer manually.');
        }
      } else if (code === 'audio-capture') {
        this.shouldKeepListening = false;
        if (this.onError) {
          this.onError('No working microphone was detected. You can type your answer manually below.');
        }
      } else if (code !== 'no-speech' && code !== 'aborted') {
        if (this.onError) {
          this.onError(`Voice recognition issue (${code}). You can continue typing manually.`);
        }
      }
    };

    recognition.onend = () => {
      if (this.startedAtMs) {
        this.accumulatedSec += Math.max(0, (Date.now() - this.startedAtMs) / 1000);
        this.startedAtMs = null;
      }
      this.isListening = false;

      if (this.shouldKeepListening) {
        try {
          recognition.start();
          return;
        } catch (err) {
          this.shouldKeepListening = false;
        }
      }

      if (this.onInterim) this.onInterim('');
      if (this.onStop) this.onStop(Math.round(this.accumulatedSec));
    };

    this.recognition = recognition;
    this.shouldKeepListening = true;

    try {
      recognition.start();
      return true;
    } catch (err) {
      this.shouldKeepListening = false;
      if (this.onError) {
        this.onError('Unable to start microphone capture. Please retry or type manually.');
      }
      return false;
    }
  }

  stop() {
    this.shouldKeepListening = false;
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (err) {
        // ignore stop errors when already stopped
      }
    }
  }

  resetDuration() {
    this.accumulatedSec = 0;
    this.startedAtMs = null;
  }

  getSpokenDurationSec() {
    let total = this.accumulatedSec;
    if (this.isListening && this.startedAtMs) {
      total += (Date.now() - this.startedAtMs) / 1000;
    }
    return Math.round(total);
  }
}
