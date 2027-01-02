import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

const manifest = 'src/blog/social-cards.json';
const registered = new Set(
  existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : [],
);
const routes = ['/'];
for (const entry of readdirSync('src/pages/posts', { withFileTypes: true })) {
  if (
    entry.isDirectory() &&
    existsSync(`src/pages/posts/${entry.name}/index.mdx`)
  ) {
    routes.push(`/posts/${entry.name}`);
  }
}

let missing = 0;
for (const route of routes) {
  const path = route === '/' ? 'public/og/home.png' : `public/og${route}.png`;
  const image = statSync(path, { throwIfNoEntry: false });
  const issues = [];
  if (!image?.isFile() || !image.size) issues.push(path);
  if (route !== '/' && !registered.has(route)) issues.push(manifest);
  if (!issues.length) continue;

  missing++;
  const message = `Missing OG image or registration for ${route} (${issues.join(', ')}). Run pnpm og:generate and commit the generated files.`;
  if (process.env.GITHUB_ACTIONS === 'true') {
    const escaped = message
      .replaceAll('%', '%25')
      .replaceAll('\r', '%0D')
      .replaceAll('\n', '%0A');
    console.log(`::warning title=Missing Open Graph image::${escaped}`);
  } else {
    console.warn(message);
  }
}

console.log(
  `Static OG images ready for ${routes.length - missing} of ${routes.length} pages.`,
);
