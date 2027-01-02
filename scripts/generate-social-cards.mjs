// Run pnpm og:generate after editing the template or post metadata.
// Commit the PNGs so production builds need no browser or font downloads.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { parse } from 'yaml';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.route('http://cards.local/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    const root = path.startsWith('/avatar/')
      ? 'public'
      : 'scripts/social-cards';
    return route.fulfill({ path: root + path });
  });
  await page.goto('http://cards.local/template.html');
  const save = async (file) => {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (img) => img.decode()));
    });
    await page.screenshot({ path: 'public/og/' + file + '.png' });
  };
  await mkdir('public/og/posts', { recursive: true });
  await save('home');
  await page.evaluate(() => {
    document.querySelector('#home').hidden = true;
    document.querySelector('#post').hidden = false;
  });
  const paths = [];
  for (const slug of (await readdir('src/pages/posts')).sort()) {
    const mdx = await readFile(
      'src/pages/posts/' + slug + '/index.mdx',
      'utf8',
    );
    const meta = parse(mdx.split(/^---\s*$/m)[1]);
    const title = meta.ogImage?.title || meta.title;
    const date = new Date(meta.date)
      .toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
      .toUpperCase();
    await page.evaluate(
      async ({ title, date, readingTime, highlight }) => {
        const [published, time] = document.querySelectorAll('#meta small');
        published.textContent = date;
        time.textContent = readingTime;
        const headline = document.querySelector('#headline');
        const accent = document.createElement('i');
        const words = title.split(' ');
        const phrase =
          highlight || words.slice(Math.ceil(words.length / 2)).join(' ');
        const start = title.lastIndexOf(phrase);
        if (start < 0)
          throw new Error('OG accent missing from title: ' + title);
        accent.textContent = phrase;
        headline.replaceChildren(
          title.slice(0, start),
          accent,
          title.slice(start + phrase.length),
        );
        headline.style.removeProperty('font-size');
        await document.fonts.ready;
        const available =
          headline.parentElement.clientHeight - headline.offsetTop - 32;
        while (headline.offsetHeight > available) {
          const size = parseFloat(getComputedStyle(headline).fontSize);
          if (size <= 40) throw new Error('Title too long: ' + title);
          headline.style.fontSize = size - 1 + 'px';
        }
      },
      {
        title,
        date,
        readingTime: meta.readingTime,
        highlight: meta.ogImage?.accent,
      },
    );
    await save('posts/' + slug);
    paths.push('/posts/' + slug);
  }
  await writeFile(
    'src/blog/social-cards.json',
    JSON.stringify(paths, null, 2) + '\n',
  );
} finally {
  await browser.close();
}
