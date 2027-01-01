import Link from 'next/link';

import { PageHeader } from '@/components/common/PageHeader';
import { Text } from '@/components/common/Text';
import { ClaymorphismTools } from '@/components/experiments/Claymorphism';
import { getExperiment } from '@/components/experiments/constants';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';
import { ExternalLink } from '@/components/Typography/ExternalLink';
import { formatPostDate } from '@/lib/datetime';

import { createOgImageUrl } from '@/utils/createOgImageUrl';

const experiment = getExperiment('claymorphism');

export const meta = {
  title: experiment.title,
  description: experiment.description,
  image: createOgImageUrl({
    title: experiment.title,
  }),
  date: experiment.date,
};

const ClaymorphismToolsPage = () => {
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
        Move the light and lift the shapes off the page. Copy the shadow into
        your own CSS.
      </p>
      <div data-lab={'/experiments/' + experiment.slug}>
        <ClaymorphismTools />

        <Text variant="body-sm" color="ink-2" className="mt-6">
          Inspired by{' '}
          <ExternalLink href="https://uxdesign.cc/claymorphism-in-user-interfaces-1757fabaa377">
            Claymorphism in User Interfaces – Michal Malewicz
          </ExternalLink>
        </Text>
      </div>
    </div>
  );
};

export default ClaymorphismToolsPage;
