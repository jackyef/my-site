import { ArrowUpRightIcon, ArrowRightIcon } from 'lucide-react';
import Link from 'next/link';

import { PageHeader } from '@/components/common/PageHeader';
import { Surface } from '@/components/common/Surface';
import { Text } from '@/components/common/Text';
import {
  EXPERIMENTS,
  experimentHref,
} from '@/components/experiments/constants';
import { PageMetaTags } from '@/components/Seo/PageMetaTags';
import { ExperimentPreview } from '@/components/experiments/ExperimentPreview';

import { createOgImageUrl } from '@/utils/createOgImageUrl';

export const meta = {
  title: 'Lab',
  description:
    'Things I build for fun, from a ballistic volume slider to a CSS generator for soft, squishy shapes.',
  image: createOgImageUrl({
    title: 'Lab',
  }),
  date: '2021-12-22T09:45:30.326Z',
};

export default function LabPage() {
  return (
    <div className="page-pad">
      <PageMetaTags
        title={meta.title}
        description={meta.description}
        image={meta.image}
      />
      <PageHeader
        eyebrow="Lab"
        title={
          <>
            Things I build <em>for fun.</em>
          </>
        }
        titleSpacing="mb-4"
      />

      <Text variant="lead" color="ink-2" className="mb-8 max-w-[62ch]">
        What if a volume slider worked like a slingshot? How squishy can I make
        a box look with just CSS? Sometimes I have to build something to find
        out.
      </Text>
      <ul className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {EXPERIMENTS.map(({ slug, label, description, source }) => (
          <li key={slug} className="min-w-0">
            <Surface
              rounded="xl"
              className="relative overflow-hidden h-full flex flex-col"
            >
              <div data-lab={experimentHref(slug)}>
                <ExperimentPreview slug={slug} />
              </div>
              <div className="px-5 pt-3 pb-2 flex flex-1 flex-col">
                <Link
                  href={experimentHref(slug)}
                  className="after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-(--color-focus-ring) focus-visible:after:rounded-xl flex justify-between items-center min-h-11 text-[18px] font-semibold text-(--color-ink) hover:text-(--color-accent-text) no-underline"
                >
                  {label}
                  <ArrowRightIcon size={17} aria-hidden />
                </Link>
                <Text variant="body-sm" className="mb-2 flex-1">
                  {description}
                </Text>
                <a
                  href={`https://github.com/jackyef/my-site/tree/master/src/components/experiments/${source}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative inline-flex self-start min-h-11 items-center gap-1 text-[13px] text-(--color-accent-text) hover:underline"
                >
                  View source <ArrowUpRightIcon aria-hidden size={13} />
                </a>
              </div>
            </Surface>
          </li>
        ))}
      </ul>
    </div>
  );
}
