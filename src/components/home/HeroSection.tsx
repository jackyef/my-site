import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';

import { Heading } from '@/components/common/Heading';

import { HeroCTA } from './HeroCTA';

const Portrait = dynamic(() => import('./Portrait'), { ssr: false });

export function HeroSection() {
  const [solid, setSolid] = useState(false);
  const reveal = useCallback(() => setSolid(true), []);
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
      <div className="hero-intro">
        <div className="hero-portrait" aria-hidden data-solid={solid}>
          <Image
            src="/avatar/resume-face.webp"
            alt=""
            width={720}
            height={720}
            unoptimized
            loading="eager"
          />
          <Portrait />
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
              I build web interfaces, design systems, and developer tools. My
              work on web performance takes me from the browser to the
              infrastructure behind it.
            </p>
            <p>
              I’ve spent five of my eight years in engineering working remotely
              with teams across five continents. That’s taught me to write
              things down clearly, ask questions early, and keep moving while I
              wait for answers.
            </p>
          </div>

          {/* CTAs */}
          <div className="flex gap-2.5 flex-wrap">
            <HeroCTA onSettled={reveal} />
          </div>
        </div>
      </div>
    </div>
  );
}
