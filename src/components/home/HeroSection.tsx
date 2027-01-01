import dynamic from 'next/dynamic';
import Image from 'next/image';

import { Heading } from '@/components/common/Heading';
import { Text } from '@/components/common/Text';

import { HeroCTA } from './HeroCTA';

const Portrait = dynamic(() => import('./Portrait'), { ssr: false });

export function HeroSection() {
  return (
    <header className="hero-pad">
      <div className="intro">
        <div className="portrait" aria-hidden>
          <div className="portrait-stage">
            <Image
              src="/avatar/resume-face.webp"
              width={720}
              height={720}
              alt=""
              loading="eager"
            />
            <Portrait />
          </div>
        </div>
        <div className="intro-title">
          <Heading level="hero">
            Jacky <em>Efendi</em>
          </Heading>
          <p>Product Engineer, Frontend &amp; beyond.</p>
        </div>
        <div className="intro-copy">
          <Text>
            I build web interfaces, design systems, and developer tools. My work
            on web performance takes me from the browser to the infrastructure
            behind it.
          </Text>
          <Text>
            I’ve spent five of my eight years in engineering working remotely
            with teams across five continents. That’s taught me to write things
            down clearly, ask questions early, and keep moving while I wait for
            answers.
          </Text>
        </div>
        <div className="intro-actions">
          <HeroCTA />
        </div>
      </div>
    </header>
  );
}
