import Link from 'next/link';

import { PageHeader } from '@/components/common/PageHeader';
import { getExperiment } from '@/components/experiments/constants';
import { WebSpeechAPIDemo } from '@/components/experiments/WebSpeechAPIDemo';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';
import { formatPostDate } from '@/lib/datetime';

import { createOgImageUrl } from '@/utils/createOgImageUrl';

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
      <PageMetaTags
        title={meta.title}
        description={meta.description}
        image={meta.image}
        publishDate={formatPostDate(meta.date)}
      />

      <Link
        href="/experiments"
        className="inline-flex min-h-11 items-center text-[13px] text-(--color-accent-text) hover:underline"
      >
        ← All experiments
      </Link>
      <PageHeader title={experiment.label} titleSpacing="mb-3" />
      <p className="mb-7 text-(--color-content-secondary)">
        Choose a language and speak into your microphone. The Web Speech API
        turns your words into text as you talk.
      </p>
      <div data-lab={'/experiments/' + experiment.slug}>
        <WebSpeechAPIDemo />
      </div>
    </div>
  );
};

export default SpeechToolsPage;
