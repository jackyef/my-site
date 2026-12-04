/**
 * Tailwind v4 CSS-variable utilities use parentheses:
 *   text-(--color-ink)     good
 *   text-[var(--color-ink)]  legacy arbitrary-value form
 */

const LEGACY_VAR_UTILITY =
  /(?:^|[\s"'`])([a-z][\w-]*)-\[var\(--[a-z0-9-]+\)\]/gi;

const extractFromLiteral = (node) => {
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return [{ value: node.value, node }];
  }
  if (node.type === 'TemplateLiteral') {
    return node.quasis.map((quasi) => ({
      value: quasi.value.cooked ?? quasi.value.raw,
      node: quasi,
    }));
  }
  return [];
};

export default {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Use Tailwind v4 CSS-variable shorthand (text-(--token)) instead of text-[var(--token)].',
    },
    schema: [],
    messages: {
      legacy:
        'Replace "{{snippet}}" with the Tailwind v4 shorthand (parentheses, no var()).',
    },
  },
  create(context) {
    const scan = (node) => {
      for (const { value, node: target } of extractFromLiteral(node)) {
        LEGACY_VAR_UTILITY.lastIndex = 0;
        let match;
        while ((match = LEGACY_VAR_UTILITY.exec(value))) {
          context.report({
            node: target,
            messageId: 'legacy',
            data: { snippet: match[0].trim() },
          });
        }
      }
    };

    return {
      Literal: scan,
      TemplateLiteral: scan,
      JSXAttribute(node) {
        if (node.value?.type === 'Literal') scan(node.value);
      },
    };
  },
};
