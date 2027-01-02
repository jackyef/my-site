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
  await page.route('http://cards.local/**', (route) =>
    route.fulfill({ path: 'public' + new URL(route.request().url()).pathname }),
  );
  await page.goto('http://cards.local/og-options/tune.html');
  await page.addStyleTag({
    content: `
 body,main,article,#frame {display:block!important;position:static;margin:0;padding:0;width:1200px;height:630px;border-radius:0}
 header,nav,footer,aside {display:none}
 section {transform:none!important}
 #headline {width:926px;white-space:normal;text-wrap:balance;overflow-wrap:anywhere}
 `,
  });
  const save = async (file) => {
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (img) => img.decode()));
    });
    await page.screenshot({ path: 'public/og/' + file + '.png' });
  };
  await mkdir('public/og/posts', { recursive: true });
  await save('home');
  await page.locator('[data-id=L3]').evaluate((button) => button.click());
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
      async ({ title, date, readingTime }) => {
        const [published, time] = document.querySelectorAll('#meta small');
        published.textContent = date;
        time.textContent = readingTime;
        const headline = document.querySelector('#headline');
        const accent = document.createElement('i');
        // Keep the selected two-line composition for the reference article.
        if (title === 'Writing Your Own CSS-in-JS Library') {
          accent.textContent = 'CSS-in-JS';
          headline.replaceChildren(
            'Writing Your Own',
            document.createElement('br'),
            accent,
            ' Library',
          );
        } else {
          const words = title.split(' ');
          const split = Math.ceil(words.length / 2);
          accent.textContent = words.slice(split).join(' ');
          headline.replaceChildren(
            words.slice(0, split).join(' ') + ' ',
            accent,
          );
        }
        headline.style.fontSize =
          document.querySelector('#headline-fontSize').value + 'px';
        await document.fonts.ready;
        const available =
          headline.parentElement.clientHeight - headline.offsetTop - 32;
        while (headline.offsetHeight > available) {
          const size = parseFloat(headline.style.fontSize);
          if (size <= 40) throw new Error('Title too long: ' + title);
          headline.style.fontSize = size - 1 + 'px';
        }
      },
      { title, date, readingTime: meta.readingTime },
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
