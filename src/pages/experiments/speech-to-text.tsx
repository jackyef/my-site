import dynamic from 'next/dynamic';

import { PageHeader } from '@/components/common/PageHeader';
import { HardNavOnLeave } from '@/components/experiments/HardNavBoundary';
import { getExperiment } from '@/components/experiments/list';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';
import { formatPostDate } from '@/lib/datetime';

import { createOgImageUrl } from '@/utils/createOgImageUrl';

const WebSpeechAPIDemo = dynamic(
  () =>
    import('@/components/experiments/WebSpeechAPIDemo').then(
      (m) => m.WebSpeechAPIDemo,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-40 rounded-lg bg-(--color-bg-hover) animate-skeleton" />
    ),
  },
);

const experiment = getExperiment('speech-to-text');

export const meta = {
  title: experiment.title,
  description: experiment.description,
  image: createOgImageUrl({
    title: experiment.title,
  }),
  date: experiment.date,
};

const SpeechToolsPage = () => {
  return (
    <div className="page-pad">
      <HardNavOnLeave />
      <PageMetaTags
        title={meta.title}
        description={meta.description}
        image={meta.image}
        publishDate={formatPostDate(meta.date)}
      />

      <PageHeader eyebrow="Lab" title={meta.title} />

      <WebSpeechAPIDemo />
    </div>
  );
};

export default SpeechToolsPage;
