import { layoutStyles, type ComponentMeta } from '../ComponentMeta.ts';

export const buttonMeta = {
  component: 'Button',
  usage:
    'Trigger an action. Use as={Link} and href for navigation requiring button emphasis.',
  tokens: [
    'background-image-action-face',
    'color-on-accent',
    'shadow-action',
    'shadow-action-pressed',
    'font-action',
    'duration-press',
    'duration-release',
  ],
  whenNotToUse: [
    {
      when: 'Adding a second primary action in the same group',
      why: 'Two equal accents obscure the next step.',
      instead:
        'Use variant="secondary" or variant="ghost" for the other action.',
    },
  ],
  allowedStyles: layoutStyles,
  limits: {},
  aliases: ['CTA', 'action'],
  replaces: ['button'],
  example: '<Button variant="primary">Primary</Button>',
} satisfies ComponentMeta;
