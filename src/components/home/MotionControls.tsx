import { useState } from 'react';
import { useReducedMotion } from 'motion/react';

import { Button } from '@/components/common/Button';
import { Surface } from '@/components/common/Surface';

import { defaults, type PortraitMotion } from './portraitMotion';

const controls: Record<
  keyof PortraitMotion,
  [string, number, number, number, string]
> = {
  travelMs: ['Travel', 400, 2200, 20, 'ms'],
  easePower: ['Deceleration', 1, 4, 0.1, ''],
  bendPercent: ['Bend', 0, 12, 1, '%'],
  bandPercent: ['Band width', 15, 65, 1, '%'],
  growthPercent: ['Growth', 5, 32, 1, '%'],
  growMs: ['Grow time', 100, 640, 10, 'ms'],
  stiffness: ['Stiffness', 140, 900, 10, ''],
  damping: ['Damping', 8, 38, 1, ''],
  throwMomentum: ['Throw momentum', 50, 200, 5, '%'],
};

export default function MotionControls({
  replay,
  onChange,
}: {
  onChange: (settings: PortraitMotion) => void;
  replay: (full: boolean) => void;
}) {
  const [settings, setSettings] = useState(defaults);
  const [copy, setCopy] = useState<'idle' | 'copied' | 'manual'>('idle');
  const json = JSON.stringify(settings, null, 2);
  function update(next: PortraitMotion) {
    setSettings(next);
    onChange(next);
  }
  const reduced = useReducedMotion();
  return (
    <Surface
      as="aside"
      data-motion-controls=""
      elevation="lg"
      className="fixed bottom-20 lg:bottom-3 right-3 z-50 w-80 max-w-[calc(100vw-1.5rem)] max-h-[70dvh] overflow-auto"
    >
      <div className="p-4 text-sm">
        <details open>
          <summary className="cursor-pointer font-semibold">
            Portrait motion
          </summary>
          <div className="my-3 grid gap-2" onChange={() => setCopy('idle')}>
            {(Object.keys(controls) as (keyof PortraitMotion)[]).map((key) => {
              const [label, min, max, step, unit] = controls[key];
              return (
                <label
                  key={key}
                  className="grid grid-cols-[6rem_1fr_4rem] items-center gap-1"
                >
                  {label}
                  <input
                    className="min-w-0 w-full accent-(--color-accent)"
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={settings[key]}
                    onChange={(e) =>
                      update({
                        ...settings,
                        [key]: e.target.valueAsNumber,
                      })
                    }
                  />
                  <span className="text-right tabular-nums">
                    {settings[key]}
                    {unit}
                  </span>
                </label>
              );
            })}
          </div>
          {reduced && <p>Turn off reduced motion to preview animations.</p>}
          <div className="flex gap-2 items-center">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                update(defaults);
                setCopy('idle');
              }}
            >
              Reset
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(json);
                  setCopy('copied');
                } catch {
                  setCopy('manual');
                }
              }}
            >
              <span aria-live="polite">
                {copy === 'copied' ? 'Copied!' : 'Copy JSON'}
              </span>
            </Button>
          </div>
          {copy === 'manual' && (
            <label>
              Clipboard unavailable. Select and copy the settings below.
              <textarea
                className="w-full font-mono"
                rows={5}
                readOnly
                value={json}
                onFocus={(event) => event.target.select()}
              />
            </label>
          )}
        </details>
        <div className="mt-3 flex gap-2">
          <Button size="sm" disabled={!!reduced} onClick={() => replay(false)}>
            Replay ripple
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={!!reduced}
            onClick={() => replay(true)}
          >
            Replay all
          </Button>
        </div>
      </div>
    </Surface>
  );
}
