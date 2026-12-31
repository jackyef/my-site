import { useState } from 'react';

import { calculateProjectilePath } from './BallisticSlider/helpers';
import { useClayCss } from './Claymorphism/useClayCss';

function Trajectory({ angle }: { angle: number }) {
  const speed = 46;
  const flight = (2 * speed * Math.sin((angle * Math.PI) / 180)) / 10;
  const points = calculateProjectilePath(speed, angle, 10, flight);
  const end = points[points.length - 1].x;
  return (
    <svg
      viewBox="-12 -8 238 112"
      className="h-full max-w-full text-(--color-accent-text)"
      aria-hidden
    >
      <path d="M0 91 H212" stroke="currentColor" opacity=".25" />
      {points.map(({ x, y }, i) => (
        <circle
          key={i}
          cx={x}
          cy={91 - y}
          r={i % 4 === 0 ? 2.6 : 1.2}
          fill="currentColor"
        />
      ))}
      <circle cx="0" cy="91" r="7" fill="currentColor" />
      <circle
        cx={end}
        cy="91"
        r="7"
        fill="var(--color-bg-panel)"
        stroke="currentColor"
        strokeWidth="3"
      />
    </svg>
  );
}

function Clay({ angle }: { angle: number }) {
  const { boxShadow } = useClayCss({
    lightAngle: (angle * Math.PI) / 180,
    elevation: 0.48,
    baseShadowColors: { red: 115, green: 59, blue: 25 },
  });
  return (
    <div
      aria-hidden
      className="rounded-[26px] size-20 bg-[#f9b581]"
      style={{ boxShadow }}
    />
  );
}

function SpeechSample() {
  const [id, setId] = useState(false);
  return (
    <>
      <div className="flex flex-col justify-center items-center gap-2 h-28">
        <div
          aria-hidden
          className="flex h-12 gap-[3px] items-center text-(--color-accent-text)"
        >
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              className="w-[3px] rounded-full bg-current"
              style={{
                height:
                  4 +
                  40 *
                    Math.sin((i * Math.PI) / 36) ** 2 *
                    Math.abs(Math.sin((id ? 1.1 : 0.78) * i)),
              }}
            />
          ))}
        </div>
        <p
          lang={id ? 'id' : 'en'}
          className="font-serif text-lg"
          aria-live="polite"
        >
          {id ? 'Selamat pagi, Jakarta.' : 'Good morning, Jakarta.'}
        </p>
      </div>
      <button
        className="min-h-11 px-3 text-[13px] text-(--color-accent-text) font-medium cursor-pointer hover:underline"
        onClick={() => setId(!id)}
      >
        {id ? 'English' : 'Indonesian'} sample ⇄
      </button>
    </>
  );
}

export function ExperimentPreview({ slug }: { slug: string }) {
  const trajectory = slug === 'ballistic-slider';
  const clay = slug === 'claymorphism';
  const [value, setValue] = useState(trajectory ? 54 : clay ? 45 : 18);
  const label = trajectory ? 'Launch angle' : clay ? 'Light angle' : 'Rotation';
  return (
    <div
      className={
        'flex flex-col items-center justify-center h-44 px-5 border-b border-(--color-border) ' +
        (clay ? 'bg-[#fce1c9] text-[#713f22]' : 'bg-(--color-bg-active)')
      }
    >
      {slug === 'speech-to-text' ? (
        <SpeechSample />
      ) : (
        <>
          <div className="flex items-center justify-center h-28 w-full">
            {trajectory ? (
              <Trajectory angle={value} />
            ) : clay ? (
              <Clay angle={value} />
            ) : (
              <div className="flex gap-5 items-center">
                <code className="text-[13px] leading-relaxed">
                  .tile {'{'}
                  <br />
                  &nbsp; rotate:{' '}
                  <span className="text-(--color-accent-text)">{value}deg</span>
                  ;<br />
                  {'}'}
                </code>
                <div
                  aria-hidden
                  className="size-14 rounded-xl bg-(--color-accent) shadow-(--shadow-md) grid place-items-center text-2xl font-serif text-(--color-on-accent)"
                  style={{ rotate: value + 'deg' }}
                >
                  J
                </div>
              </div>
            )}
          </div>
          <label className="flex items-center w-full max-w-72 gap-3 text-[12px] font-medium">
            {label}
            <input
              type="range"
              aria-label={label}
              aria-valuetext={value + ' degrees'}
              className="flex-1 min-w-0 h-11 cursor-pointer accent-(--color-accent)"
              min={trajectory ? 10 : clay ? 0 : -90}
              max={trajectory ? 70 : clay ? 360 : 90}
              value={value}
              onChange={(event) => setValue(event.target.valueAsNumber)}
            />
            <span className="w-8 text-right tabular-nums">{value}°</span>
          </label>
        </>
      )}
    </div>
  );
}
