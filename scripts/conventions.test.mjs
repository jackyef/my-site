/**
 * Conventions the type-checker already almost catches, plus the ones ESLint
 * cannot see (token registry vs generated theme, Spec coverage, no JS Tailwind
 * config, agent-text budget).
 *
 * Run: pnpm test:conventions
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { Linter } from 'eslint';
import ts from 'typescript';
import { readDesign } from './ds-theme.ts';
import tseslint from 'typescript-eslint';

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

describe('token registry vs generated theme', () => {
  test('every documented token is declared in the generated theme', () => {
    const constants = read('src/components/design-system/constants.ts');
    const css = read('src/styles/theme.generated.css');
    const tokens = [...constants.matchAll(/token:\s*'(--[a-z0-9-]+)'/g)].map(
      (m) => m[1],
    );

    assert.ok(tokens.length > 10, 'expected to find registry tokens');

    const missing = tokens.filter((token) => {
      const declared = new RegExp(`${token.replaceAll('-', '\\-')}\\s*:`);
      return !declared.test(css);
    });

    assert.deepEqual(missing, []);
  });
});

describe('common primitives are on /design', () => {
  test('each registered component has a live demo in its own Spec', () => {
    const path = 'src/components/design-system/sections/ComponentsSection.tsx';
    const tree = ts.createSourceFile(
      path,
      read(path),
      ts.ScriptTarget.Latest,
      true,
    );
    const { sharedComponents, componentDirectory } = readDesign();
    const imported = new Set();
    const demos = [];
    function visit(node) {
      if (
        ts.isImportDeclaration(node) &&
        node.moduleSpecifier.text.startsWith(
          componentDirectory.replace(/^src/, '@') + '/',
        )
      ) {
        const bindings = node.importClause?.namedBindings;
        if (bindings && ts.isNamedImports(bindings)) {
          for (const binding of bindings.elements)
            imported.add(binding.name.text);
        }
      }
      if (
        ts.isJsxSelfClosingElement(node) &&
        node.tagName.getText() === 'Spec'
      ) {
        const prop = (key) =>
          node.attributes.properties.find(
            (a) => ts.isJsxAttribute(a) && a.name.text === key,
          )?.initializer;
        const name = prop('name')?.text;
        assert.ok(imported.has(name), 'Missing shared import for ' + name);
        function renders(child) {
          if (
            (ts.isJsxOpeningElement(child) ||
              ts.isJsxSelfClosingElement(child)) &&
            child.tagName.getText() === name
          )
            return true;
          return ts.forEachChild(child, renders);
        }
        assert.ok(renders(prop('demo')), 'Missing live demo for ' + name);
        demos.push(name);
      }
      ts.forEachChild(node, visit);
    }
    visit(tree);
    assert.deepEqual(demos.sort(), sharedComponents.sort());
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
    const agents = read('AGENTS.md').length;
    const claude = read('CLAUDE.md').length;
    assert.ok(agents < 2000, `AGENTS.md is ${agents} bytes`);
    assert.ok(claude < 2000, `CLAUDE.md is ${claude} bytes`);
  });

  test('component catalogs and convention essays stay deleted', () => {
    assert.equal(existsSync(join(ROOT, 'docs/component-library.md')), false);
    assert.equal(existsSync(join(ROOT, 'docs/frontend-conventions.md')), false);
  });
});
