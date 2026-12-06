import * as LZString from 'lz-string';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

import { PageHeader } from '@/components/common/PageHeader';
import { SandpackStyles } from '@/components/experiments/CodePlayground/SandpackStyles';
import { getExperiment } from '@/components/experiments/constants';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';
import { formatPostDate } from '@/lib/datetime';

import { createOgImageUrl } from '@/utils/createOgImageUrl';

const CodePlayground = dynamic(
  () =>
    import('@/components/experiments/CodePlayground/CodePlayground').then(
      (m) => m.CodePlayground,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="mt-4 h-[60vh] rounded-lg border border-(--color-border) bg-(--color-bg-panel) animate-skeleton"
        aria-hidden="true"
      />
    ),
  },
);

const experiment = getExperiment('playground');

export const meta = {
  title: experiment.title,
  description: experiment.description,
  image: createOgImageUrl({
    title: experiment.title,
  }),
  date: experiment.date,
};

const PlaygroundPage = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [initialCode, setInitialCode] = useState<string | undefined>(undefined);

  useEffect(() => {
    const compressedCodeFromHash =
      typeof window !== 'undefined'
        ? window.location.hash.replace('#code=', '')
        : '';

    setInitialCode(
      compressedCodeFromHash
        ? LZString.decompressFromEncodedURIComponent(compressedCodeFromHash)
        : undefined,
    );

    setIsInitialized(true);
  }, []);

  return (
    <div className="page-pad">
      <SandpackStyles />
      <PageMetaTags
        title={meta.title}
        description={meta.description}
        image={meta.image}
        publishDate={formatPostDate(meta.date)}
      />
      <PageHeader eyebrow="Lab" title={meta.title} />

      {isInitialized && <CodePlayground initialCode={initialCode} />}
    </div>
  );
};

export default PlaygroundPage;
