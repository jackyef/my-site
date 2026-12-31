import {
  CheckIcon,
  CopyIcon,
  MicIcon,
  SquareIcon,
  Trash2Icon,
} from 'lucide-react';
import { useState, useEffect } from 'react';

import { Button } from '@/components/common/Button';
import { SectionLabel } from '@/components/common/SectionLabel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Surface } from '@/components/common/Surface';

import { type Language, useSpeechRecognition } from './useSpeechRecognition';
import { Waveform } from './Waveform';

const labels = {
  idle: 'Start listening',
  starting: 'Connecting…',
  listening: 'Stop listening',
  stopping: 'Stopping…',
  unsupported: 'Speech recognition unavailable',
};

export function WebSpeechAPIDemo() {
  const [language, setLanguage] = useState<Language>('en-US');
  const { state, output, interim, error, toggle, clear } =
    useSpeechRecognition(language);
  const [feedback, setFeedback] = useState('');
  const listening = state === 'listening';
  const busy = state !== 'idle' && state !== 'unsupported';
  const sample =
    language === 'id-ID' ? 'Selamat pagi, Jakarta.' : 'Good morning, Jakarta.';
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(''), 2000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(output);
      setFeedback('Copied');
    } catch {
      setFeedback('Select the text to copy it.');
    }
  }

  return (
    <>
      <Surface rounded="xl" className="overflow-hidden">
        <div
          data-lab-stage
          className="bg-(--color-bg-hover) flex flex-col items-center px-4 py-6 sm:py-8"
        >
          <fieldset
            disabled={busy}
            className="max-w-full w-60 disabled:opacity-65"
          >
            <legend className="sr-only">Spoken language</legend>
            <SegmentedControl<Language>
              value={language}
              onChange={setLanguage}
              className="[&_button]:min-h-11 [&_button]:text-[13px]"
              options={[
                { value: 'en-US', label: 'English' },
                { value: 'id-ID', label: 'Indonesian' },
              ]}
            />
          </fieldset>
          <div className="mt-9 mb-5 sm:scale-125">
            <Waveform listening={listening} />
          </div>
          <div className="text-center text-(--color-accent-text) mb-6">
            <SectionLabel className="mb-1">
              <span role="status">
                {listening ? 'Listening' : busy ? labels[state] : 'Try saying'}
              </span>
            </SectionLabel>
            <p
              className="font-serif italic text-[clamp(21px,3vw,30px)]"
              lang={language}
            >
              “{sample}”
            </p>
          </div>
          {state === 'unsupported' ? (
            <p role="status" className="text-sm text-center">
              This browser doesn’t support speech recognition. Try opening this
              page in Chrome.
            </p>
          ) : (
            <Button
              className="min-h-12 min-w-44 justify-center gap-2 cursor-pointer disabled:opacity-70 shadow-(--shadow-sm)"
              disabled={busy && !listening}
              onClick={toggle}
            >
              {listening ? (
                <SquareIcon size={14} fill="currentColor" aria-hidden />
              ) : (
                <MicIcon size={17} aria-hidden />
              )}
              {labels[state]}
            </Button>
          )}
          {error && (
            <p
              role="alert"
              className="mt-4 max-w-[44ch] text-center text-sm text-(--color-ink-2)"
            >
              {error}
            </p>
          )}
        </div>
        <div className="border-t border-(--color-border) px-4 sm:px-6 py-4">
          <div className="flex items-center gap-1 mb-2">
            <SectionLabel as="h2" className="mr-auto">
              Transcript
            </SectionLabel>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Copy transcript"
              className="min-h-11 min-w-11 gap-1.5 cursor-pointer disabled:opacity-50"
              disabled={!output}
              onClick={copy}
            >
              {feedback === 'Copied' ? (
                <CheckIcon size={15} />
              ) : (
                <CopyIcon size={15} />
              )}
              <span className="hidden sm:inline">
                {feedback === 'Copied' ? 'Copied' : 'Copy'}
              </span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Clear transcript"
              className="min-h-11 min-w-11 gap-1.5 cursor-pointer disabled:opacity-50"
              disabled={!output || busy}
              onClick={clear}
            >
              <Trash2Icon size={15} />
              <span className="hidden sm:inline">Clear</span>
            </Button>
          </div>
          <p className="min-h-20 leading-relaxed [overflow-wrap:anywhere]">
            <span aria-live="polite">{output}</span>
            <span className="text-(--color-ink-3)">
              {interim
                ? ' ' + interim
                : !output
                  ? 'Your words will appear here.'
                  : ''}
            </span>
          </p>
          <div role="status" className="text-xs text-(--color-ink-3)">
            {feedback}
          </div>
        </div>
      </Surface>
      <p className="mt-4 text-[13px] text-(--color-ink-3)">
        Your browser may send audio to its speech recognition service. This page
        doesn’t save your transcript.
      </p>
    </>
  );
}
