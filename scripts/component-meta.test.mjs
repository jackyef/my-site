import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { readDesign } from './ds-theme.ts';

test('shared component metadata matches the guide and real examples', async () => {
  const { componentDirectory: folder, sharedComponents: names } = readDesign();
  const files = globSync(folder + '/**/*.meta.ts');
  assert.deepEqual(
    files.map((file) => basename(file, '.meta.ts')).sort(),
    names.sort(),
  );
  for (const file of files) {
    const [meta] = Object.values(await import(pathToFileURL(file).href));
    assert.equal(meta.component, basename(file, '.meta.ts'));
    const source = readFileSync(meta.source, 'utf8').replace(/\s+/g, ' ');
    assert.ok(
      source.includes(meta.example),
      file + ' needs an up-to-date example',
    );
  }
});
