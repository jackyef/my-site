import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, test } from 'node:test';

import { getFeaturedWritings } from '../src/blog/featured.ts';
import { postSearchUrl } from '../src/components/CommandPalette/hooks/usePostSearch.ts';
import {
  EXPERIMENTS,
  experimentHref,
  getExperiment,
} from '../src/components/experiments/constants.ts';
import index from '../src/utils/pageSearch/_files/pages-data.json' with { type: 'json' };

describe('post search', () => {
  const posts = readdirSync('src/pages/posts').map((slug) => {
    const link = '/posts/' + slug;
    const source = readFileSync('src/pages' + link + '/index.mdx', 'utf8');
    return { link, source, entry: index.find((item) => item.link === link) };
  });

  test('every post is discoverable', () => {
    for (const { link, entry } of posts)
      assert.ok(entry, link + ' missing, run pnpm build:index');
  });
  test('no deleted posts remain', () => {
    for (const { link } of index)
      assert.ok(
        posts.some((p) => p.link === link),
        link,
      );
  });
  test('no duplicate results', () =>
    assert.equal(new Set(index.map((p) => p.link)).size, index.length));
  test('search titles match published titles', () => {
    for (const { source, entry, link } of posts)
      assert.equal(
        entry.title,
        source.match(/^title:\s*(.+)$/m)[1].trim(),
        link,
      );
  });
  test('descriptions reflect current frontmatter', () => {
    for (const { source, entry, link } of posts)
      assert.equal(
        entry.description,
        source
          .match(/^description:\s*([\s\S]*?)^date:/m)[1]
          .trim()
          .replace(/\s+/g, ' '),
        link,
      );
  });
  test('previews have one opening and closing marker in order', () => {
    for (const { source, link } of posts)
      assert.deepEqual(
        source.match(/!(?:start|end)-of-preview/g),
        ['!start-of-preview', '!end-of-preview'],
        link,
      );
  });
  test('posts can be sorted by publication date', () => {
    for (const { source, link } of posts)
      assert.ok(
        Number.isFinite(Date.parse(source.match(/^date: '(.+)'/m)?.[1])),
        link,
      );
  });
  for (const [name, query] of [
    ['literal plus signs', 'Next.js + Preact'],
    ['parameter delimiters', 'CSS&tag=tech'],
    ['fragment markers', 'C# basics'],
    ['literal percent escapes', '%20'],
    ['emoji', '🔉♻️'],
  ])
    test('round trips ' + name, () => {
      const url = new URL(postSearchUrl(query), 'https://example.org');
      assert.deepEqual([...url.searchParams], [['q', query]]);
    });
  test('padded terms share a cache key', () =>
    assert.equal(postSearchUrl('  FLIP  '), postSearchUrl('FLIP')));
});

describe('featured writing', () => {
  const latest = { title: 'New post', link: '/posts/new' };
  const css = { title: 'Writing Your Own CSS-in-JS Library' };
  const web = { title: 'Web security implications of 3rd party resources 🕵️' };
  const select = (...items) => getFeaturedWritings(items);
  test('empty archive', () => assert.deepEqual(select(), []));
  test('latest carries its link and badge', () =>
    assert.deepEqual(select(latest), [{ ...latest, isLatest: true }]));
  test('badges do not leak into the archive', () => {
    const item = Object.freeze({ ...latest });
    select(item);
    assert.equal(item.isLatest, undefined);
  });
  test('latest is not repeated when curated', () =>
    assert.equal(select(css, web).length, 2));
  test('curated matches tolerate title suffixes', () =>
    assert.equal(select(latest, web)[1].title, web.title));
  test('editorial order takes precedence over input order', () =>
    assert.deepEqual(select(latest, css, web).slice(1), [web, css]));
  test('other archive items stay out', () =>
    assert.equal(select(latest, { title: 'Older' }).length, 1));
  test('first matching edition wins', () =>
    assert.equal(
      select(latest, css, { ...css, title: css.title + ' v2' })[1].title,
      css.title,
    ));
});

describe('experiment catalog', () => {
  const slugs = EXPERIMENTS.map((e) => e.slug);
  test('unique routes', () => assert.equal(new Set(slugs).size, slugs.length));
  test('URL-safe slugs', () => {
    for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });
  test('hub destinations exist', () => {
    for (const slug of slugs)
      assert.ok(existsSync('src/pages' + experimentHref(slug) + '.tsx'), slug);
  });
  test('every standalone experiment appears in the hub', () =>
    assert.deepEqual(
      [...slugs].sort(),
      readdirSync('src/pages/experiments')
        .filter((f) => f.endsWith('.tsx') && f !== 'index.tsx')
        .map((f) => f.slice(0, -4))
        .sort(),
    ));
  test('newest first', () => {
    const dates = EXPERIMENTS.map((e) => Date.parse(e.date));
    assert.deepEqual(
      dates,
      [...dates].sort((a, b) => b - a),
    );
  });
  test('readable publication dates', () => {
    for (const e of EXPERIMENTS)
      assert.ok(Number.isFinite(Date.parse(e.date)), e.slug);
  });
  test('palette labels distinguish destinations', () =>
    assert.equal(
      new Set(EXPERIMENTS.map((e) => e.label.trim().toLowerCase())).size,
      slugs.length,
    ));
  test('page metadata resolves by slug', () => {
    for (const e of EXPERIMENTS)
      assert.equal(getExperiment(e.slug).title, e.title);
  });
  test('unknown page identifies the missing slug', () =>
    assert.throws(() => getExperiment('missing-demo'), /missing-demo/));
});
