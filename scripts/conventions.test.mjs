/**
 * Conventions the type-checker already almost catches, plus the ones ESLint
 * cannot see (token registry vs globals.css, Spec coverage, no JS Tailwind
 * config, agent-text budget).
 *
 * Run: pnpm test:conventions
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';

import { readDesign, resolveTheme, themeOutputs, themePath } from './ds-theme.ts';
import site from '../eslint-rules/index.mjs';

const tsParser = tseslint.parser;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');

const lint = (code, filename, rule) => {
  const linter = new Linter({ configType: 'flat' });
  return linter.verify(
    code,
    [
      {
        files: ['**/*.{ts,tsx,js,jsx}'],
        plugins: { site },
        languageOptions: {
          parser: tsParser,
          parserOptions: {
            ecmaFeatures: { jsx: true },
            sourceType: 'module',
            ecmaVersion: 2022,
          },
        },
        rules: { [rule]: 'error' },
      },
    ],
    filename,
  );
};

describe('eslint: icon-suffix', () => {
  test('accepts *Icon named imports', () => {
    const messages = lint(
      `import { SearchIcon, MoonIcon } from 'lucide-react';\n`,
      'src/x.tsx',
      'site/icon-suffix',
    );
    assert.equal(messages.length, 0);
  });

  test('rejects lucide imports without the Icon suffix', () => {
    const messages = lint(
      `import { Search } from 'lucide-react';\n`,
      'src/x.tsx',
      'site/icon-suffix',
    );
    assert.equal(messages.length, 1);
    assert.match(messages[0].message, /SearchIcon/);
  });

  test('rejects namespace imports from icon libraries', () => {
    const messages = lint(
      `import * as Icons from 'lucide-react';\n`,
      'src/x.tsx',
      'site/icon-suffix',
    );
    assert.equal(messages.length, 1);
  });

  test('allows type-only imports that are not components', () => {
    const messages = lint(
      `import type { LucideProps } from 'lucide-react';\n`,
      'src/x.tsx',
      'site/icon-suffix',
    );
    assert.equal(messages.length, 0);
  });
});

describe('eslint: canonical-css-var-utilities', () => {
  test('accepts the v4 shorthand', () => {
    const messages = lint(
      `const x = 'text-(--color-ink) bg-(--color-bg-panel)';\n`,
      'src/x.tsx',
      'site/canonical-css-var-utilities',
    );
    assert.equal(messages.length, 0);
  });

  test('rejects the legacy [var(--token)] form', () => {
    const messages = lint(
      `const x = 'text-[var(--color-ink)]';\n`,
      'src/x.tsx',
      'site/canonical-css-var-utilities',
    );
    assert.equal(messages.length, 1);
  });
});

describe('eslint: no-default-export-common', () => {
  test('rejects default exports under components/common', () => {
    const messages = lint(
      `export default function Chip() { return null; }\n`,
      'src/components/common/Chip/index.tsx',
      'site/no-default-export-common',
    );
    assert.equal(messages.length, 1);
  });

  test('ignores default exports outside common/', () => {
    const messages = lint(
      `export default function Page() { return null; }\n`,
      'src/pages/index.tsx',
      'site/no-default-export-common',
    );
    assert.equal(messages.length, 0);
  });
});

describe('eslint: no-removed-typography', () => {
  test('rejects removed typography names', () => {
    const messages = lint(
      `import { PageTitle } from '@/components/Typography/PageTitle';\n`,
      'src/x.tsx',
      'site/no-removed-typography',
    );
    assert.equal(messages.length, 1);
  });
});

describe('generated design tokens', () => {
  test('the active theme matches DESIGN.md', () => {
    assert.match(read('src/styles/globals.css'), /@import ['"]\.\/theme\.generated\.css['"]/);
    for (const [path, expected] of Object.entries(themeOutputs())) {
      assert.equal(read(path), expected, 'Run pnpm ds:theme');
    }
  });
  test('every documented token is declared in the generated theme', () => {
    const constants = read('src/components/design-system/constants.ts');
    const css = read(themePath);
    const tokens = [
      ...constants.matchAll(/token:\s*'(--[a-z0-9-]+)'/g),
    ].map((m) => m[1]);

    assert.ok(tokens.length > 10, 'expected to find registry tokens');

    const missing = tokens.filter((token) => {
      const declared = new RegExp(
        `${token.replaceAll('-', '\\-')}\\s*:`,
      );
      return !declared.test(css);
    });

    assert.deepEqual(missing, []);
  });
});

describe('common primitives are on /design', () => {
  test('shared component contracts use registered design tokens', async () => {
    const { common, modes } = resolveTheme(readDesign());
    const root = 'src/components/common';
    const design = read('DESIGN.md');
    for (const entry of readdirSync(join(ROOT, root), { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const path = `${root}/${entry.name}/${entry.name}.meta.ts`;
      assert.ok(design.includes(path), `Link ${path} from DESIGN.md`);
      const exports = Object.values(await import(`../${path}`));
      assert.equal(exports.length, 1, path);
      const [meta] = exports;
      assert.ok(meta.example.includes(meta.component), path);
      for (const token of meta.tokens) {
        assert.ok(
          Object.hasOwn(common, token) ||
            Object.values(modes).every((mode) => Object.hasOwn(mode, token)),
          `${path} references unknown role ${token}`,
        );
      }
    }
  });

  test('every common/ directory is named in ComponentsSection', () => {
    const commonRoot = join(ROOT, 'src/components/common');
    const dirs = readdirSync(commonRoot, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();

    const section = read(
      'src/components/design-system/sections/ComponentsSection.tsx',
    );
    const named = new Set(
      [...section.matchAll(/name="([A-Za-z]+)"/g)].map((m) => m[1]),
    );
    const also = [...section.matchAll(/'([A-Za-z]+)'/g)]
      .map((m) => m[1])
      .filter((n) => dirs.includes(n));

    for (const n of also) named.add(n);

    const missing = dirs.filter((d) => !named.has(d));
    assert.deepEqual(
      missing,
      [],
      'add a <Spec> (or an Also-in-common chip) when adding a primitive',
    );
  });
});

describe('Tailwind is CSS-first', () => {
  test('there is no tailwind.config.js', () => {
    for (const name of [
      'tailwind.config.js',
      'tailwind.config.ts',
      'tailwind.config.mjs',
      'safelists.js',
    ]) {
      assert.equal(existsSync(join(ROOT, name)), false, name);
    }
  });

  test('globals.css does not load a JS config with @config', () => {
    const css = read('src/styles/globals.css');
    assert.doesNotMatch(css, /@config\b/);
  });
});

describe('agent-text budget', () => {
  test('root instructions stay small', () => {
    // Count hand-written instructions separately from Next's injected blocks.
    const agents = read('AGENTS.md').replace(
      /<!-- BEGIN:(nextjs-agent-(?:rules|upgrade)) -->[\s\S]*?<!-- END:\1 -->/g,
      '',
    ).length;
    const claude = read('CLAUDE.md').length;
    assert.ok(agents < 800, `AGENTS.md is ${agents} bytes`);
    assert.ok(claude < 1200, `CLAUDE.md is ${claude} bytes`);
  });

  test('component catalogs and convention essays stay deleted', () => {
    assert.equal(existsSync(join(ROOT, 'docs/component-library.md')), false);
    assert.equal(existsSync(join(ROOT, 'docs/frontend-conventions.md')), false);
  });
});
