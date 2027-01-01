import type { ComponentMeta } from '../ComponentMeta.ts';

export const mdxProviderMeta = {
  component: 'MDXProvider',
  usage: 'Render serialized MDX through the site component registry.',
  tokens: [],
  whenNotToUse: [],
  allowedStyles: [],
  limits: {},
  aliases: ['article renderer'],
  replaces: [],
  example: '<MDXProvider mdxSource={post.mdxSource} />',
} satisfies ComponentMeta;
