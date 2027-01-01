import { Volume2Icon } from 'lucide-react';

import { ClayShapes, defaults, useShadow } from './Claymorphism/ClayShapes';
import { Waveform } from './WebSpeechAPIDemo/Waveform';

function Trajectory() {
  return (
    <div className="flex items-end gap-2 text-(--color-accent-text)">
      <Volume2Icon size={19} strokeWidth={1.6} />
      <svg viewBox="0 0 212 96" width="212" height="96" fill="none">
        <path
          d="M4 86 H208"
          stroke="currentColor"
          opacity=".3"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M4 86 Q88 -68 172 86"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="1 6"
          strokeLinecap="round"
        />
        <circle cx="88" cy="9" r="6" fill="currentColor" />
        <circle
          cx="172"
          cy="86"
          r="7"
          fill="var(--color-surface-raised)"
          stroke="currentColor"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}

function Clay() {
  const { boxShadow } = useShadow(defaults);
  return <ClayShapes boxShadow={boxShadow} />;
}

function SpeechSample() {
  return (
    <div className="flex flex-col items-center gap-2 text-(--color-accent-text)">
      <Waveform />
      <p lang="en" className="font-serif text-xl italic">
        “Good morning, Jakarta.”
      </p>
    </div>
  );
}

function Playground() {
  return (
    <div className="flex gap-6 items-center text-[#e4ecec]">
      <code className="text-[13px] leading-relaxed">
        <span className="text-[#9cdbcf]">.tile</span> {'{'}
        <br />
        &nbsp; rotate: <span className="text-[#ffcfa2]">18deg</span>;<br />
        {'}'}
      </code>
      <span className="size-14 rotate-[18deg] rounded-xl bg-[#9cdbcf] shadow-lg grid place-items-center text-2xl font-serif text-[#21343b]">
        J
      </span>
    </div>
  );
}

const illustrations: Record<string, { art: typeof Clay; background: string }> =
  {
    'ballistic-slider': {
      art: Trajectory,
      background: 'bg-(--color-surface-selected)',
    },
    playground: { art: Playground, background: 'bg-[#25323c]' },
    'speech-to-text': {
      art: SpeechSample,
      background: 'bg-(--color-surface-hover)',
    },
    claymorphism: { art: Clay, background: 'bg-[#fce1c9]' },
  };

export function ExperimentPreview({ slug }: { slug: string }) {
  const illustration = illustrations[slug];
  if (!illustration) return null;
  const { art: Art, background } = illustration;
  return (
    <div
      data-lab-stage={slug !== 'playground' ? '' : undefined}
      aria-hidden="true"
      className={
        'grid place-items-center h-40 border-b border-(--color-border) ' +
        background
      }
    >
      <Art />
    </div>
  );
}
