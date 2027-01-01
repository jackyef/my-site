import type { ComponentMeta } from '../component-meta';

export const textLinkMeta = {
  component: 'TextLink',
  example: '<TextLink href="/blog">blog</TextLink>',
  source: 'src/components/resume/sections.tsx',
  aliases: ['inline link'],
  replaces: [],
  whenNotToUse: [
    {
      when: 'Using a button for inline navigation',
      why: 'Links expose the destination and browser navigation actions.',
      instead:
        'Use TextLink in prose and standalone for isolated destinations.',
    },
  ],
  limits: {},
  allowedStyles: [],
} satisfies ComponentMeta;
