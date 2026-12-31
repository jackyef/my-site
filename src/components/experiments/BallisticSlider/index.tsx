import { CrosshairIcon, PlayIcon, Volume2Icon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/common/Button';
import { Surface } from '@/components/common/Surface';

import { clamp } from '@/utils/math';

const width = 400;
const baseline = 208;

// Fixed launch speed with v²/g equal to one track. Horizontal speed is
// constant, so the same parabola describes the aim guide and every frame.
function trajectory(degrees: number) {
  const angle = (degrees * Math.PI) / 180;
  const range = width * Math.sin(2 * angle);
  const peak = (width * Math.sin(angle) ** 2) / 2;
  return {
    range,
    peak,
    volume: Math.round((100 * range) / width),
    duration: 780 * Math.sin(angle),
  };
}

export function BallisticSlider() {
  const [angle, setAngle] = useState(62);
  const [volume, setVolume] = useState(0);
  const [debug, setDebug] = useState(false);
  const [phase, setPhase] = useState<'ready' | 'aiming' | 'flying' | 'landed'>(
    'ready',
  );
  const ball = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  const flying = phase === 'flying';
  const { range, peak, duration, volume: target } = trajectory(angle);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function launch(degrees: number) {
    const shot = trajectory(degrees);
    const start = performance.now();
    setAngle(degrees);
    setPhase('flying');
    const tick = (now: number) => {
      const t = shot.duration ? clamp(0, (now - start) / shot.duration, 1) : 1;
      const x = (shot.range * t) / width;
      const y = (-4 * shot.peak * t * (1 - t)) / baseline;
      if (ball.current)
        ball.current.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else {
        setVolume(shot.volume);
        setPhase('landed');
      }
    };
    tick(
      matchMedia('(prefers-reduced-motion: reduce)').matches
        ? start + 1000
        : start,
    );
  }

  function aim(degrees: number) {
    setAngle(clamp(0, Math.round(degrees), 90));
    setPhase('ready');
    if (ball.current) ball.current.style.transform = '';
  }

  return (
    <Surface rounded="xl" className="overflow-hidden">
      <div
        data-lab-stage
        className="bg-(--color-bg-active) px-4 sm:px-8 py-5 sm:py-7 text-(--color-accent-text)"
      >
        <div className="flex justify-between items-baseline">
          <span className="eyebrow">Volume</span>
          <output
            aria-label="Volume"
            className="font-serif font-bold text-4xl tabular-nums"
          >
            {volume}%
          </output>
        </div>
        <div className="flex items-end gap-2 max-w-[570px] mx-auto pr-3 pb-8">
          <button
            type="button"
            role="slider"
            style={{ touchAction: 'none' }}
            aria-label="Launch angle"
            aria-valuenow={angle}
            aria-valuetext={angle + ' degrees'}
            aria-valuemin={0}
            aria-valuemax={90}
            aria-disabled={flying}
            className="grid place-items-center shrink-0 size-12 rounded-full bg-(--color-accent) text-(--color-on-accent) shadow-(--shadow-md) cursor-grab active:cursor-grabbing select-none"
            onPointerDown={(e) => {
              if (flying || !e.isPrimary || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              if (ball.current) ball.current.style.transform = '';
              setPhase('aiming');
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const dx = e.clientX - rect.left - rect.width / 2;
              const dy = rect.top + rect.height / 2 - e.clientY;
              if (Math.hypot(dx, dy) > 8)
                setAngle(
                  Math.round(
                    (Math.atan2(Math.max(0, dy), Math.max(0, dx)) * 180) /
                      Math.PI,
                  ),
                );
            }}
            onPointerUp={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              e.currentTarget.releasePointerCapture(e.pointerId);
              launch(angle);
            }}
            onLostPointerCapture={() =>
              setPhase((current) => (current === 'aiming' ? 'ready' : current))
            }
            onKeyDown={(e) => {
              if (flying) return;
              const next: Record<string, number> = {
                ArrowLeft: angle - 1,
                ArrowDown: angle - 1,
                ArrowRight: angle + 1,
                ArrowUp: angle + 1,
                Home: 0,
                End: 90,
              };
              if (e.key in next) {
                e.preventDefault();
                aim(next[e.key]);
              }
            }}
            onClick={(e) => {
              if (!e.detail && !flying) launch(angle);
            }}
          >
            <Volume2Icon
              size={23}
              aria-hidden
              style={{
                transform:
                  phase === 'aiming' ? 'rotate(-' + angle + 'deg)' : undefined,
              }}
            />
          </button>
          <div className="flex-1 min-w-0 relative mb-6">
            <svg
              viewBox="0 0 400 208"
              aria-hidden
              className="w-full overflow-visible block"
            >
              <path
                d="M0 208H400"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                opacity=".25"
              />
              <path
                d={`M0 208H${volume * 4}`}
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {debug && (
                <path
                  d={`M0 208L${range / 2} ${baseline - peak}V208 M0 ${baseline - peak}H400`}
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  opacity=".45"
                />
              )}
              <path
                d={`M0 208 Q${range / 2} ${baseline - 2 * peak} ${range} 208`}
                stroke="currentColor"
                strokeLinecap="round"
                fill="none"
                strokeWidth="2.3"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="0.1 8"
              />
            </svg>
            <span
              aria-hidden
              className="absolute bottom-0 size-5 rounded-full bg-(--color-bg-panel) border-[3px] border-current -translate-x-1/2 translate-y-1/2"
              style={{ left: (range / width) * 100 + '%' }}
            />
            <span
              aria-hidden
              ref={ball}
              className="absolute inset-0 pointer-events-none"
            >
              <span className="absolute bottom-0 size-3 rounded-full bg-current -translate-x-1/2 translate-y-1/2" />
            </span>
            <div
              aria-hidden
              className="absolute inset-x-0 top-full mt-4 flex justify-between text-[11px] tabular-nums"
            >
              {[0, 25, 50, 75, 100].map((value) => (
                <span key={value}>{value}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 border-t border-(--color-border)">
        <div className="flex gap-4 text-[13px] tabular-nums text-(--color-ink-2)">
          <span>
            Angle <strong>{angle}°</strong>
          </span>
          <span>
            Aim <strong>{target}%</strong>
          </span>
        </div>
        <Button
          className="gap-2 min-h-11 cursor-pointer justify-center min-w-24 disabled:opacity-60"
          size="sm"
          disabled={flying}
          onClick={() => launch(angle)}
        >
          <PlayIcon size={14} aria-hidden />
          Launch
        </Button>
      </div>
      {debug && (
        <div className="px-5 pb-4 text-sm text-(--color-ink-2) tabular-nums">
          Peak height {peak.toFixed(1)} · Range {range.toFixed(1)} / 400 ·
          Flight {Math.round(duration)} ms
        </div>
      )}
      <div className="border-t border-(--color-border) px-4 flex flex-wrap gap-x-4 justify-between items-center">
        <Button
          variant="ghost"
          size="sm"
          className="min-h-11 gap-2 cursor-pointer"
          aria-pressed={debug}
          onClick={() => setDebug(!debug)}
        >
          <CrosshairIcon size={15} aria-hidden />
          Debug mode {debug ? 'on' : 'off'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="min-h-11 cursor-pointer"
          onClick={() => {
            cancelAnimationFrame(frame.current);
            aim(62);
            setVolume(0);
          }}
        >
          Reset
        </Button>
      </div>
    </Surface>
  );
}
