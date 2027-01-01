import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import importX from 'eslint-plugin-import-x';
import prettierConfig from 'eslint-config-prettier';
import prettierPlugin from 'eslint-plugin-prettier';

import shadcn from '@shadcn/lint';

import { readDesign } from './scripts/ds-theme.ts';
import site from './eslint-rules/index.mjs';

const prettierRcConfig = {
  bracketSpacing: true,
  printWidth: 80,
  singleQuote: true,
  trailingComma: 'all',
  arrowParens: 'always',
  proseWrap: 'always',
};

export default defineConfig(
  {
    ignores: [
      '.next/**',
      'out/**',
      'node_modules/**',
      'public/**',
      'tmp/**',
      '*.config.*',
      '.prettierrc.js',
    ],
  },

  // TypeScript
  ...tseslint.configs.recommended,

  // Prettier (disables conflicting rules)
  prettierConfig,

  // Source files
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'import-x': importX,
      prettier: prettierPlugin,
      site,
    },
    settings: {
      'import-x/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './',
        },
      },
    },
    rules: {
      // TypeScript
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-require-imports': 'off',

      // React hooks
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // Import ordering
      'import-x/prefer-default-export': 'off',
      'import-x/no-named-as-default-member': 'off',
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling'],
          pathGroups: [
            { pattern: '@/components/**', group: 'internal' },
            {
              pattern: '@/hooks/**',
              group: 'internal',
              position: 'after',
            },
            {
              pattern: '@/context/**',
              group: 'internal',
              position: 'after',
            },
            {
              pattern: '@/utils/**',
              group: 'internal',
              position: 'after',
            },
            {
              pattern: '@/styles/**',
              group: 'internal',
              position: 'after',
            },
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
        },
      ],

      // Prettier
      'prettier/prettier': ['error', prettierRcConfig],

      // Conventions that used to live in AGENTS.md / docs/*.md
      'site/icon-suffix': 'error',
      'site/canonical-css-var-utilities': 'error',
      'site/no-removed-typography': 'error',
      'site/no-default-export-common': 'error',
    },
  },
  {
    files: ['src/**/*.tsx'],
    plugins: { shadcn },
    settings: {
      shadcn: {
        ui: '@/components/common',
        componentImports: ['^@/components/common/'],
        note: "See DESIGN.md and the component's .meta.ts for what to use instead.",
      },
    },
    rules: {
      'shadcn/no-restyle': ['error', { allow: ['layout'], contracts: [] }],
      'shadcn/no-raw-colors': 'error',
      'shadcn/no-arbitrary-values': ['warn', { allow: ['layout'] }],
    },
  },
  {
    files: ['src/components/common/**/*.tsx'],
    rules: {
      'shadcn/no-restyle': 'off',
      'shadcn/no-arbitrary-values': 'off',
    },
  },
  {
    // Authored artwork uses its own palette. Component calls still follow contracts.
    files: readDesign().policy.artwork,
    rules: {
      'shadcn/no-raw-colors': 'off',
      'shadcn/no-arbitrary-values': 'off',
    },
  },
);
