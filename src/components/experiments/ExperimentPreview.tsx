import { Volume2Icon } from 'lucide-react';

import { useClayCss } from './Claymorphism/useClayCss';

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
          fill="var(--color-bg-panel)"
          stroke="currentColor"
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}

function Clay() {
  const { boxShadow } = useClayCss({
    lightAngle: Math.PI / 3,
    elevation: 0.48,
    baseShadowColors: { red: 115, green: 59, blue: 25 },
  });
  return (
    <div className="flex items-center gap-4">
      <span
        className="size-12 rounded-full bg-[#ffe9af]"
        style={{ boxShadow }}
      />
      <span
        className="size-20 rounded-[26px] bg-[#f9b581] -rotate-12"
        style={{ boxShadow }}
      />
      <span
        className="size-9 rounded-xl bg-[#fff4dc] rotate-12"
        style={{ boxShadow }}
      />
    </div>
  );
}

function SpeechSample() {
  return (
    <div className="flex flex-col items-center gap-2 text-(--color-accent-text)">
      <div className="flex h-12 gap-[3px] items-center">
        {Array.from({ length: 36 }, (_, i) => (
          <span
            key={i}
            className="w-[3px] rounded-full bg-current"
            style={{
              height:
                4 +
                40 *
                  Math.sin((i * Math.PI) / 36) ** 2 *
                  Math.abs(Math.sin(1.1 * i)),
            }}
          />
        ))}
      </div>
      <p lang="id" className="font-serif text-xl italic">
        “Selamat pagi, Jakarta.”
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
      background: 'bg-(--color-bg-active)',
    },
    playground: { art: Playground, background: 'bg-[#25323c]' },
    'speech-to-text': {
      art: SpeechSample,
      background: 'bg-(--color-bg-hover)',
    },
    claymorphism: { art: Clay, background: 'bg-[#fce1c9]' },
  };

export function ExperimentPreview({ slug }: { slug: string }) {
  const illustration = illustrations[slug];
  if (!illustration) return null;
  const { art: Art, background } = illustration;
  return (
    <div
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
