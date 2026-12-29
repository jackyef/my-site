import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import Link from 'next/link';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  TrainFrontIcon,
  XIcon,
} from 'lucide-react';

import { timelineEvents } from '@/components/about/careerEvents';
import { SceneErrorBoundary } from '@/components/resume/SceneErrorBoundary';
import styles from '@/components/resume/Journey.module.css';

import { useReduceMotion } from '@/hooks/useReduceMotion';

const Train = dynamic(() => import('@/components/resume/Train'), {
  ssr: false,
});
const stops = [...timelineEvents].reverse();
const format = new Intl.DateTimeFormat('en', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const stories = [
  'I studied informatics from seven to four, then taught English after class. Teaching helped pay the bills and sharpened my own English.',
  'My first full-time programming job was in my hometown. Two months into probation, I got an offer from Tokopedia.',
  'I had two months to prepare for Tokopedia and my first move away from home. I spent them studying.',
  'I built mobile web features with React and helped introduce GraphQL at Tokopedia. My projects included TopChat, TokoPoints and Mitra Tokopedia.',
  'I took on more responsibility for mobile web performance and began working on the infrastructure behind our frontend.',
  'I moved from product work to frontend infrastructure, building tools and running workshops for other engineers.',
  'Our monorepo served about 80 developers. We cut staging build times by 90% and brought mobile home page LCP down from 4.1 to 1.7 seconds.',
  'After three years at Tokopedia, I took November off to rest before joining a fully remote team.',
  'I worked across the storefront, from catalog to checkout, and maintained shared libraries with teammates around the world.',
  'I led Platform UX, setting technical direction, planning projects and reviewing code to help teammates ship.',
  'I chose to return to hands-on engineering. Today I’m leading the migration of a seven-year-old design system.',
];
const title = (i: number) =>
  i === 0
    ? 'Studying & teaching'
    : stops[i].title.replace(/ [📝🛏]/u, '').replace(' - ', ' · ');
export default function Journey() {
  const [stop, setStop] = useState(0);
  const [failed, setFailed] = useState(false);
  const still = useReduceMotion();
  const dialog = useRef<HTMLDialogElement>(null);
  const event = stops[stop];
  const last = stop === stops.length - 1;
  useEffect(() => {
    const move = (e: KeyboardEvent) => {
      if (dialog.current?.open || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowRightIcon')
        setStop((i) => Math.min(i + 1, stops.length - 1));
      if (e.key === 'ArrowLeftIcon') setStop((i) => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', move);
    return () => window.removeEventListener('keydown', move);
  }, []);
  return (
    <div className={styles.trip}>
      <Head>
        <title>Career Express | Jacky Efendi</title>
      </Head>
      <div className={styles.scene} aria-hidden="true">
        {!failed && (
          <SceneErrorBoundary onError={() => setFailed(true)}>
            <Train stop={stop} still={still} />
          </SceneErrorBoundary>
        )}
      </div>
      <header>
        <span>
          <TrainFrontIcon size={21} /> Career Express
        </span>
        <Link href="/resume">
          Back to résumé <XIcon size={17} />
        </Link>
      </header>
      <section aria-live="polite">
        <small>
          {format.format(event.from)} —{' '}
          {last ? 'Present' : format.format(event.to)}
        </small>
        <h1>{title(stop)}</h1>
        {['Sticker Mule', 'Tokopedia'].includes(event.description) && (
          <strong>{event.description}</strong>
        )}
        <p>{stories[stop] ?? event.description}</p>
        <button onClick={() => dialog.current?.showModal()}>
          Read the full story
        </button>
      </section>
      <footer>
        <small>
          Stop {String(stop + 1).padStart(2, '0')} / {stops.length}
        </small>
        <nav aria-label="Career stops">
          {stops.map((item, i) => (
            <button
              key={item.from.toISOString()}
              title={title(i)}
              aria-label={format.format(item.from) + ' ' + title(i)}
              aria-current={stop === i ? 'step' : undefined}
              data-past={i < stop}
              onClick={() => setStop(i)}
            />
          ))}
        </nav>
        <div>
          <button
            aria-label="Previous stop"
            disabled={!stop}
            onClick={() => setStop(stop - 1)}
          >
            <ArrowLeftIcon size={19} />
          </button>
          <button onClick={() => setStop(last ? 0 : stop + 1)}>
            {last ? 'Ride again' : 'Next stop'} <ArrowRightIcon size={19} />
          </button>
        </div>
      </footer>
      <dialog ref={dialog}>
        <button
          aria-label="Close story"
          onClick={() => dialog.current?.close()}
        >
          <XIcon />
        </button>
        <h2>{title(stop)}</h2>
        {event.details}
      </dialog>
    </div>
  );
}
