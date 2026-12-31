import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { secondsToMMSS } from '../src/components/Audio/helpers.ts';
import {
  trajectory,
  width,
} from '../src/components/experiments/BallisticSlider/helpers.ts';
import {
  formatDate,
  formatMonth,
  formatPostDate,
  getMonthDifference,
  getTimeDifference,
} from '../src/lib/datetime.ts';
import { formatNumber } from '../src/lib/number.ts';

describe('audio playback clock', () => {
  for (const [name, time, label] of [
    ['initial position', 0, '0:00'],
    ['pad seconds', 9, '0:09'],
    ['two-digit seconds', 10, '0:10'],
    ['avoid early rollover', 59.99, '0:59'],
    ['minute boundary', 60, '1:00'],
    ['long recording', 3661, '61:01'],
    ['negative seek', -1, '0:00'],
    ['live duration', Infinity, '0:00'],
  ])
    test(name, () => assert.equal(secondsToMMSS(time), label));
});

describe('number grouping', () => {
  for (const [name, value, expected] of [
    ['below grouping threshold', 999, '999'],
    ['first separator', 1000, '1,000'],
    ['repeated groups', 123456789, '123,456,789'],
    ['absolute magnitude', -9000, '9,000'],
    ['fractional digits stay together', 1234.5678, '1,234.5678'],
  ])
    test(name, () => assert.equal(formatNumber(value), expected));
});

describe('ballistic slider', () => {
  const shot = trajectory(30);
  const path = Array.from({ length: 33 }, (_, i) => shot.positionAt(i / 32));
  test('zero flight stays at origin', () => {
    const zero = trajectory(0);
    assert.equal(zero.duration, 0);
    assert.deepEqual(zero.positionAt(1), { x: 0, y: 0 });
  });
  test('invalid flight never emits NaN coordinates', () =>
    assert.deepEqual(trajectory(NaN).positionAt(0.5), { x: 0, y: 0 }));
  test('the guide and animation agree at launch and landing', () => {
    assert.deepEqual(path[0], { x: 0, y: 0 });
    assert.deepEqual(path.at(-1), { x: shot.range, y: 0 });
  });
  test('horizontal progress is strictly increasing', () => {
    for (let i = 1; i < path.length; i++) assert.ok(path[i].x > path[i - 1].x);
  });
  test('apex follows gravity', () => {
    assert.ok(Math.abs(Math.max(...path.map((p) => p.y)) - width / 8) < 1e-9);
    assert.equal(path[16].y, shot.peak);
  });
  test('range uses horizontal velocity', () =>
    assert.ok(Math.abs(path.at(-1).x - (width * Math.sqrt(3)) / 2) < 1e-9));
  test('vertical flight lands once at the origin', () => {
    const vertical = trajectory(90);
    const samples = Array.from({ length: 32 }, (_, i) =>
      vertical.positionAt((i + 1) / 32),
    );
    assert.deepEqual(
      samples.filter((p) => p.y === 0),
      [{ x: 0, y: 0 }],
    );
  });
});

describe('dates and resume durations', () => {
  const start = new Date(2023, 11, 31, 12);
  const after = (months) => new Date(2023, 11 + months, 1, 12);
  test('year crossing counts one calendar month', () =>
    assert.equal(getMonthDifference(start, after(1)), 1));
  test('reverse difference retains sign', () =>
    assert.equal(getMonthDifference(after(14), start), -14));
  for (const [name, months, label] of [
    ['same month', 0, '1m'],
    ['partial year', 10, '11m'],
    ['first complete year', 11, '1y'],
    ['anniversary month included', 12, '1y 1m'],
    ['multiple full years', 23, '2y'],
    ['multi-year remainder', 26, '2y 3m'],
  ])
    test(name, () =>
      assert.equal(getTimeDifference(start, after(months)), label),
    );
  test('default date uses US order', () =>
    assert.equal(formatDate(start), 'December 31, 2023'));
  test('British order survives formatter caching', () =>
    assert.equal(formatDate(start, false, 'en-GB'), '31 December 2023'));
  test('time mode adds minutes', () =>
    assert.match(formatDate(start, true), /12:00/));
  test('month alone omits year', () =>
    assert.equal(formatMonth(start), 'December'));
  test('short month with year', () =>
    assert.equal(formatMonth(start, true, 'en-US', 'short'), 'Dec 2023'));
  test('post dates use UTC across midnight', () =>
    assert.equal(
      formatPostDate('2024-03-01T01:00:00+02:00', true),
      formatPostDate('2024-02-29', true),
    ));
});
