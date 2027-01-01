import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { output, readDesign, renderTheme } from './ds-theme.ts';

test('the active stylesheet imports the current generated theme', () => {
  const css = readFileSync('src/styles/globals.css', 'utf8');
  assert.match(css, /@import ['"]\.\/theme\.generated\.css['"];/);
  assert.equal(readFileSync(output, 'utf8'), renderTheme(readDesign()));
});

test('missing declarations fail before writing a partial theme', () => {
  const design = readDesign();
  delete design.modes.dim['--color-ink'];
  assert.throws(() => renderTheme(design), /--color-ink in dim/);
});

test('the theme covers every live mode and font pairing', async () => {
  const { THEMES } =
    await import('../src/components/design-system/constants.ts');
  const { PAIRING_IDS, DEFAULT_PAIRING_ID } =
    await import('../src/utils/fonts/pairings.ts');
  const { modes, defaults, pairings } = readDesign();
  assert.deepEqual(Object.keys(modes).sort(), [...THEMES].sort());
  assert.deepEqual(Object.keys(pairings).sort(), [...PAIRING_IDS].sort());
  for (const [key, value] of Object.entries(pairings[DEFAULT_PAIRING_ID])) {
    assert.equal(defaults[key], value, key);
  }
});
