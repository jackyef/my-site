import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  globSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ESLint } from 'eslint';
import { readDesign } from './ds-theme.ts';

test('all public imports enforce visual ownership and allow layout', async () => {
  const { sharedComponents, componentDirectory } = readDesign();
  const imports = sharedComponents.map((name) => {
    const folder = name === 'HorizontalDivider' ? 'Divider' : name;
    return `import { ${name} } from '${componentDirectory.replace(/^src/, '@')}/${folder}';`;
  });
  const calls = sharedComponents.map(
    (name) => `<${name} className="mt-2 rounded-lg" />;`,
  );
  const [result] = await new ESLint().lintText(
    [
      ...imports,
      ...calls,
      '<div className="max-w-[58ch] bg-red-500 p-[13px]" />;',
    ].join('\n'),
    { filePath: 'src/pages/design-contract-probe.tsx' },
  );
  const findings = result.messages.filter((m) =>
    m.ruleId?.startsWith('shadcn/'),
  );
  assert.deepEqual(
    findings.filter((m) => m.ruleId === 'shadcn/no-restyle').map((m) => m.line),
    calls.map((_, i) => imports.length + i + 1),
  );
  assert.deepEqual(
    findings.slice(-2).map((m) => [m.ruleId, m.severity]),
    [
      ['shadcn/no-raw-colors', 2],
      ['shadcn/no-arbitrary-values', 1],
    ],
  );
  assert.equal(findings.length, calls.length + 2);
});

test('hook checks source counts, preserves unrelated entries and rejects stale CI baselines', async (t) => {
  mkdirSync('tmp', { recursive: true });
  const cwd = mkdtempSync('tmp/ds-contract-');
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const { componentDirectory } = readDesign();
  for (const file of [
    'DESIGN.md',
    'src/styles/theme.generated.css',
    componentDirectory,
  ]) {
    cpSync(file, join(cwd, file), { recursive: true });
  }
  for (const path of globSync(componentDirectory + '/**/*.meta.ts')) {
    const [{ source }] = Object.values(await import(join(process.cwd(), path)));
    cpSync(source, join(cwd, source));
  }
  const file = 'src/styles/example.css';
  const key = JSON.stringify([file, 'raw-color', '#123456']);
  const other = JSON.stringify(['src/other.css', 'raw-color', '#654321']);
  const baseline = join(cwd, 'ds-baseline.json');
  const before = { [key]: 1, [other]: 2 };
  writeFileSync(baseline, JSON.stringify(before));
  const run = (source, ci = false) => {
    writeFileSync(join(cwd, file), source);
    return spawnSync(
      process.execPath,
      [join(process.cwd(), 'scripts/ds-validate.ts'), '--hook'],
      {
        cwd,
        encoding: 'utf8',
        input: JSON.stringify({ tool_input: { file_path: file } }),
        env: { ...process.env, CI: ci ? '1' : '' },
      },
    );
  };
  const readCounts = () => JSON.parse(readFileSync(baseline, 'utf8'));
  const css = '.test { color: #123456; }';
  assert.equal(run('\n' + css).status, 0);
  const duplicate = run(css + css);
  assert.equal(duplicate.status, 2);
  assert.match(duplicate.stderr, /raw-color/);
  assert.match(run('', true).stderr, /stale-baseline/);
  assert.deepEqual(readCounts(), before);
  assert.equal(run('').status, 0);
  assert.deepEqual(readCounts(), { [other]: 2 });
});
