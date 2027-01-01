import { layoutStyles, type ComponentMeta } from '../ComponentMeta.ts';

export const surfaceMeta = {
  component: 'Surface',
  usage:
    'Provide elevation, corner shape and a boundary for composed contents.',
  tokens: [
    'color-surface-raised',
    'shadow-card',
    'shadow-lift',
    'shadow-overlay',
    'color-border',
  ],
  whenNotToUse: [],
  allowedStyles: layoutStyles,
  limits: {},
  aliases: ['container'],
  replaces: [],
  example:
    '<Surface rounded="xl" className="overflow-hidden">{children}</Surface>',
} satisfies ComponentMeta;
