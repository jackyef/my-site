import Link from 'next/link';

import { PageHeader } from '@/components/common/PageHeader';
import { Text } from '@/components/common/Text';
import { BallisticSlider } from '@/components/experiments/BallisticSlider';
import { getExperiment } from '@/components/experiments/constants';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';

import { createOgImageUrl } from '@/utils/createOgImageUrl';

const experiment = getExperiment('ballistic-slider');

export const meta = {
  title: experiment.title,
  description: experiment.description,
  image: createOgImageUrl({
    title: experiment.title,
  }),
  date: experiment.date,
};

export default function BallisticSliderPage() {
  return (
    <div className="page-pad">
      <PageMetaTags
        title={meta.title}
        description={meta.description}
        image={meta.image}
      />
      <Link
        href="/experiments"
        className="inline-flex min-h-11 items-center text-[13px] text-(--color-accent-text) hover:underline"
      >
        ← All experiments
      </Link>
      <PageHeader title={meta.title} titleSpacing="mb-3" />
      <Text color="ink-2" className="mb-7 text-pretty">
        Drag the speaker up and to the right, then release to launch. Can you
        land on 50%?
      </Text>
      <div data-lab={'/experiments/' + experiment.slug}>
        <BallisticSlider />
      </div>
      <Text variant="caption" className="mt-4">
        Use the arrow keys on the speaker to aim and Space to launch. Your
        device volume stays the same.
      </Text>
    </div>
  );
}
