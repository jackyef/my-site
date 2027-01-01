import { layoutStyles, type ComponentMeta } from '../ComponentMeta.ts';

export const headingMeta = {
  component: 'Heading',
  usage: 'Select visual hierarchy with level and document semantics with as.',
  tokens: ['font-display', 'text-hero', 'text-page', 'color-content-primary'],
  whenNotToUse: [],
  allowedStyles: layoutStyles,
  limits: {},
  aliases: ['headline'],
  replaces: [],
  example:
    '<Heading level="hero" className="mb-3">Jacky <em>Efendi</em></Heading>',
} satisfies ComponentMeta;
