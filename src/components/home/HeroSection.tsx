import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';

import { Heading } from '@/components/common/Heading';

import { DraggablePortrait } from './DraggablePortrait';
import { HeroCTA } from './HeroCTA';
import { defaults, playRipple } from './portraitMotion';

const MotionControls = dynamic(() => import('./MotionControls'), {
  ssr: false,
});
const Portrait = dynamic(() => import('./Portrait'), { ssr: false });

export function HeroSection() {
  const intro = useRef<HTMLDivElement>(null);
  const portrait = useRef<HTMLDivElement>(null);
  const { query } = useRouter();
  const [take, setTake] = useState(0);
  const config = useRef(defaults);
  const blueprint = useRef<HTMLImageElement>(null);
  const stop = useRef<() => void>(undefined);
  const source = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const image = new window.Image();
    image.src = '/avatar/portrait-depth.png';
    blueprint.current = image;
    return () => stop.current?.();
  }, []);

  const ripple = useCallback((button: HTMLDivElement) => {
    if (!intro.current || !portrait.current || !blueprint.current) return;
    stop.current?.();
    source.current = button;
    stop.current = playRipple(
      intro.current,
      portrait.current,
      button,
      blueprint.current,
      config.current,
    );
  }, []);

  function replay(full: boolean) {
    if (!full && source.current?.isConnected) {
      ripple(source.current);
    } else {
      stop.current?.();
      setTake((t) => t + 1);
    }
  }
  const grid = useRef<HTMLSpanElement>(null);
  return (
    <div
      className="hero-pad"
      onPointerMove={(event) => {
        const layer = grid.current;
        if (event.pointerType !== 'mouse' || !layer || !layer.offsetWidth)
          return;
        const rect = layer.getBoundingClientRect();
        layer.style.setProperty(
          '--pointer-x',
          event.clientX - rect.left + 'px',
        );
        layer.style.setProperty('--pointer-y', event.clientY - rect.top + 'px');
      }}
    >
      <span aria-hidden ref={grid} className="hero-grid blueprint-bg" />
      <div ref={intro} className="hero-intro">
        <div ref={portrait} className="hero-portrait">
          <DraggablePortrait config={config}>
            <Image
              draggable={false}
              src="/avatar/resume-face.webp"
              alt=""
              width={720}
              height={720}
              unoptimized
              loading="eager"
            />
            <Portrait />
          </DraggablePortrait>
          <canvas
            aria-hidden
            className="portrait-grid"
            width={384}
            height={384}
          />
        </div>
        <div>
          {/* Heading */}
          <Heading level="hero" className="mb-3">
            Jacky <em>Efendi</em>
          </Heading>

          {/* Role */}
          <p
            className="text-balance font-serif font-light text-(--color-ink-2) mb-[18px] tracking-[-0.01em]"
            style={{ fontSize: 'clamp(18px, 2.5vw, 24px)' }}
          >
            Product Engineer, Frontend &amp; beyond.
          </p>

          <div className="max-w-[58ch] space-y-3 mb-7 leading-[1.7] text-(--color-ink-2) text-pretty">
            <p>
              I build for the web: performance, design systems, developer
              tooling, and the product interfaces people actually use. Frontend
              is where I go deepest, but I&apos;ve spent enough time in the
              surrounding infrastructure to understand how the whole thing fits
              together.
            </p>
            <p>
              8 years in, 5 fully remote across teams on 5 continents. I&apos;ve
              come to believe async work runs on a few things: writings that
              leave little room for guessing, questions asked early but not
              treated as blockers, a bias toward making progress with what you
              have and trust that everyone is doing the same.
            </p>
          </div>

          {/* CTAs */}
          <div className="flex gap-2.5 flex-wrap">
            <HeroCTA key={take} onImpact={ripple} />
          </div>
        </div>
      </div>
      {query.debug === 'avatar' && (
        <MotionControls
          onChange={(settings) => {
            config.current = settings;
          }}
          replay={replay}
        />
      )}
    </div>
  );
}
