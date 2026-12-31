import { useEffect, useRef, useState } from 'react';

export type Language = 'en-US' | 'id-ID';

type State = 'idle' | 'starting' | 'listening' | 'stopping' | 'unsupported';

const messages: Partial<Record<SpeechRecognitionErrorCode, string>> = {
  'not-allowed':
    'Microphone access is blocked. Allow it in your browser settings and try again.',
  'audio-capture': 'No microphone was found. Connect one and try again.',
  'no-speech':
    'I didn’t catch that. Try speaking a little closer to the microphone.',
  network:
    'Couldn’t reach the speech service. Check your connection and try again.',
  'language-not-supported':
    'Try the other language. This one isn’t supported by your browser.',
};

export function useSpeechRecognition(language: Language) {
  const session = useRef<SpeechRecognition | null>(null);
  const [state, setState] = useState<State>('idle');
  const [output, setOutput] = useState('');
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const Recognition =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) {
      setState('unsupported');
      return;
    }
    const recognition = new Recognition();
    session.current = recognition;
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    setError('');
    recognition.onstart = () => setState('listening');
    recognition.onend = () => {
      setState('idle');
      setInterim('');
    };
    recognition.onerror = (event) => {
      if (event.error !== 'aborted')
        setError(
          messages[event.error] ?? 'Recognition stopped. Please try again.',
        );
      setInterim('');
      setState('idle');
    };
    recognition.onresult = (event) => {
      const final: string[] = [];
      const partial: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result.isFinal) partial.push(result[0].transcript.trim());
        else if (i >= event.resultIndex)
          final.push(result[0].transcript.trim());
      }
      if (final.length)
        setOutput((previous) => [previous, ...final].filter(Boolean).join(' '));
      setInterim(partial.join(' '));
    };
    return () => {
      recognition.onstart =
        recognition.onend =
        recognition.onerror =
        recognition.onresult =
          null;
      recognition.abort();
      session.current = null;
    };
  }, [language]);

  function toggle() {
    const recognition = session.current;
    if (!recognition) return;
    setError('');
    try {
      if (state === 'listening') {
        setState('stopping');
        recognition.stop();
      } else if (state === 'idle') {
        setState('starting');
        recognition.start();
      }
    } catch {
      setState('idle');
      setError('Couldn’t change the microphone state. Please try again.');
    }
  }

  return { state, output, interim, error, toggle, clear: () => setOutput('') };
}
