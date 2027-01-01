import type { ComponentMeta } from '../component-meta';

export const pageHeaderMeta = {
  component: 'PageHeader',
  example: '<PageHeader title={meta.title} />',
  source: 'src/pages/experiments/playground.tsx',
  aliases: ['page title'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Rebuilding the standard title and description',
      why: 'Repeated header markup drifts in spacing.',
      instead: 'Compose PageHeader.',
    },
  ],
  limits: {},
  allowedStyles: [],
} satisfies ComponentMeta;
