import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { toOptionId } from '../src/components/CommandPalette/activeOption.ts';
import {
  parseRgb,
  toHex,
  luminance,
  contrastRatio,
  gradeContrast,
} from '../src/components/design-system/color.ts';
import {
  PAGE_LINKS,
  TOOL_LINKS,
  isNavItemActive,
} from '../src/components/layout/navigation.ts';
import { getPlatformMetaKey } from '../src/utils/keyboard/index.ts';

describe('navigation', () => {
  const links = [...PAGE_LINKS, ...TOOL_LINKS];
  for (const [name, path, expected] of [
    ['home only at root', '/', ['/']],
    ['top-level page', '/about', ['/about']],
    ['nested section', '/about/work', ['/about']],
    ['trailing slash', '/blog/', ['/blog']],
    ['article belongs to blog', '/posts/hello', ['/blog']],
    ['Lab owns demos', '/experiments/playground', ['/experiments']],
    ['design destination', '/design', ['/design']],
    ['prefix collision', '/blogroll', []],
    ['unlisted route', '/404', []],
  ])
    test(name, () =>
      assert.deepEqual(
        links
          .filter((item) => isNavItemActive(item, path))
          .map((item) => item.href),
        expected,
      ),
    );
});

describe('command palette', () => {
  test('server rendering needs no browser globals', () =>
    assert.equal(getPlatformMetaKey(), 'Ctrl'));
  for (const [name, nav, key] of [
    ['desktop Apple', { platform: 'MacIntel' }, 'Cmd'],
    ['external iPad keyboard', { platform: 'iPad' }, 'Cmd'],
    ['Windows', { platform: 'Win32' }, 'Ctrl'],
    [
      'client hints fallback',
      { platform: '', userAgentData: { platform: 'macOS' } },
      'Cmd',
    ],
    ['privacy-restricted platform', {}, 'Ctrl'],
    [
      'primary platform wins',
      { platform: 'Linux', userAgentData: { platform: 'macOS' } },
      'Ctrl',
    ],
  ])
    test(name, (t) => {
      const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
      t.after(() => {
        if (original) Object.defineProperty(globalThis, 'window', original);
        else delete globalThis.window;
      });
      globalThis.window = { navigator: nav };
      assert.equal(getPlatformMetaKey(), key);
    });
  test('option IDs are safe for selectors', () =>
    assert.match(toOptionId('post', ' /CSS + JS? ✨'), /^[a-z][a-z0-9-]*$/));
  test('different option groups can share labels', () =>
    assert.notEqual(toOptionId('post', 'About'), toOptionId('page', 'About')));
});

describe('design system contrast', () => {
  const black = [0, 0, 0],
    white = [255, 255, 255];
  test('computed RGB channels', () =>
    assert.deepEqual(parseRgb('rgb(12, 34, 56)'), [12, 34, 56]));
  test('alpha excluded from RGB tuple', () =>
    assert.deepEqual(parseRgb('rgba(90, 80, 70, 0.4)'), [90, 80, 70]));
  test('unresolved tokens have no RGB reading', () =>
    assert.equal(parseRgb('transparent'), null));
  test('hex output preserves leading zeros', () =>
    assert.equal(toHex('rgb(0, 1, 15)'), '#00010f'));
  test('fractional channels round before conversion', () =>
    assert.equal(toHex('rgb(254.6, 32.2, 16.5)'), '#ff2011'));
  test('named colors remain readable', () => assert.equal(toHex('red'), 'red'));
  test('green channel weight', () =>
    assert.equal(luminance([0, 255, 0]), 0.7152));
  test('low intensity uses linear segment', () =>
    assert.ok(Math.abs(luminance([10, 10, 10]) - 0.00303527) < 1e-8));
  test('midtones use gamma correction', () =>
    assert.ok(Math.abs(luminance([128, 128, 128]) - 0.21586) < 0.00001));
  test('maximum contrast', () => assert.equal(contrastRatio(black, white), 21));
  test('equal colors', () => assert.equal(contrastRatio(white, white), 1));
  test('foreground and background can swap', () =>
    assert.equal(contrastRatio(white, black), contrastRatio(black, white)));
  for (const [ratio, grade] of [
    [7, 'AAA'],
    [6.999, 'AA'],
    [4.5, 'AA'],
    [4.499, 'AA Large'],
    [3, 'AA Large'],
    [2.999, 'Fail'],
  ])
    test('ratio ' + ratio + ' grades as ' + grade, () =>
      assert.equal(gradeContrast(ratio), grade),
    );
});
