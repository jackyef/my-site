import type { ComponentMeta } from '../ComponentMeta.ts';

export const highlightMeta = {
  component: 'highlight',
  usage:
    'Tokenize a code string with the registered Prism language. This export is a function.',
  tokens: ['code-base', 'code-comment'],
  whenNotToUse: [],
  allowedStyles: [],
  limits: {},
  aliases: ['syntax highlighter'],
  replaces: [],
  example: "highlight(boxShadowCss, 'css')",
} satisfies ComponentMeta;
