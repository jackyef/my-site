import { Heading } from '@/components/common/Heading';

import { HeroCTA } from './HeroCTA';

export function HeroSection() {
  return (
    <div className="hero-pad">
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
          I build web interfaces, design systems, and developer tools. My work
          on web performance takes me from the browser to the infrastructure
          behind it.
        </p>
        <p>
          I’ve spent five of my eight years in engineering working remotely with
          teams across five continents. That’s taught me to write things down
          clearly, ask questions early, and keep moving while I wait for
          answers.
        </p>
      </div>

      {/* CTAs */}
      <div className="flex gap-2.5 flex-wrap">
        <HeroCTA />
      </div>
    </div>
  );
}
