import { layoutStyles, type ComponentMeta } from '../ComponentMeta.ts';

export const sectionLabelMeta = {
  component: 'SectionLabel',
  usage: 'Name a group of controls or a navigation section.',
  tokens: ['text-label', 'color-content-tertiary'],
  whenNotToUse: [],
  allowedStyles: layoutStyles,
  limits: {},
  aliases: ['eyebrow'],
  replaces: [],
  example:
    '<SectionLabel as="h2" className="mr-auto">Transcript</SectionLabel>',
} satisfies ComponentMeta;
