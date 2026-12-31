import fs from 'fs';
import path from 'path';

import { serialize } from 'next-mdx-remote/serialize';

import {
  collectHeadings,
  rehypePlugins,
  rehypePluginsForPreview,
} from '@/components/common/MDX/plugins/rehypePlugins';

import type { PostMeta, Post, PostHeading } from './types';

type Opts = {
  limit?: number;
  onlyPreview?: boolean;
  tags?: string[];
};

const getTitleInFrontMatter = (mdxContent: string) => {
  const firstDelimiter = mdxContent.indexOf('---');
  const secondDelimiter = mdxContent.indexOf('---', firstDelimiter + 1);

  const frontmatterContent = mdxContent.slice(
    firstDelimiter + 3,
    secondDelimiter,
  );

  const title = frontmatterContent.match(
    /title:( |\s)(.*?)description:/ms,
  )?.[1] as string;

  return title.trim();
};

const getDateInFrontMatter = (mdxContent: string) => {
  const firstDelimiter = mdxContent.indexOf('---');
  const secondDelimiter = mdxContent.indexOf('---', firstDelimiter + 1);

  const frontmatterContent = mdxContent.slice(
    firstDelimiter + 3,
    secondDelimiter,
  );

  const date = frontmatterContent.match(/date: \'(.*)\'/)?.[1] as string;

  return new Date(date);
};

const getTagsInFrontMatter = (mdxContent: string) => {
  const firstDelimiter = mdxContent.indexOf('---');
  const secondDelimiter = mdxContent.indexOf('---', firstDelimiter + 1);

  const frontmatterContent = mdxContent.slice(
    firstDelimiter + 3,
    secondDelimiter,
  );

  const tags = frontmatterContent.match(/tags: (.*)/)?.[1] as string;

  return JSON.parse(tags.replace(/'/g, '"')) as string[];
};

export const getMDXContent = (filePath: string, onlyPreview?: boolean) => {
  const mdxPath = path.join(filePath);
  let source = fs.readFileSync(mdxPath, 'utf8').toString();

  const title = getTitleInFrontMatter(source);

  if (!onlyPreview) {
    source = source.replace(
      /{\/\* \!start-of-preview \*\/}(.*){\/\* \!end-of-preview \*\/}(.*)/s,
      [
        `<Flipped flipId="${title}-excerpt" spring="noWobble">`,
        `<div id="${title}-excerpt">$1</div>`,
        '</Flipped>',
        '<div id="restOfArticle">',
        '$2',
        '</div>',
      ].join('\n'),
    );
  }

  return !onlyPreview
    ? source
    : source.slice(0, source.indexOf('{/* !end-of-preview */}'));
};

export const getPostFromMDXContent = async (
  mdxContent: string,
  link: string,
  onlyPreview?: boolean,
) => {
  // Filled during serialize, by a plugin appended after rehype-slug so the ids
  // it reads are the ones that end up in the document.
  const headings: PostHeading[] = [];

  const mdxSource = await serialize(mdxContent, {
    parseFrontmatter: true,
    mdxOptions: {
      rehypePlugins: [
        ...(!onlyPreview ? rehypePlugins : rehypePluginsForPreview),
        collectHeadings(headings),
      ],
      format: 'mdx',
    },
  });

  const frontmatter = mdxSource.frontmatter as unknown as PostMeta;

  return {
    link,
    metadata: {
      date: frontmatter.date,
      description: frontmatter.description,
      tags: frontmatter.tags,
      ogImage: frontmatter.ogImage,
      title: frontmatter.title,
      readingTime: frontmatter.readingTime,
    },
    headings,
    mdxSource,
  };
};

export const getPost = async (filePath: string) => {
  const mdxContent = getMDXContent(filePath);
  const rootPathStart = filePath.indexOf('src/pages');
  const link = filePath
    .replace('/index.mdx', '')
    .replace(/\.mdx$/, '')
    .substring(rootPathStart + 'src/pages'.length);

  return getPostFromMDXContent(mdxContent, link);
};

// Public tags are broad. Group related pieces more narrowly for Read next.
const topics = [
  [
    'leveraging-ai-for-the-rest-of-us',
    'what-makes-a-senior-in-the-ai-driven-era',
    'a-year-into-working-remotely-a-retrospective',
  ],
  [
    'a-year-into-working-remotely-a-retrospective',
    '6-things-i-learned-during-my-remote-job-search',
    'tech-folks-take-care-of-yourself',
  ],
  [
    '1brc-nodejs-learnings',
    'building-an-audio-loop-player-on-the-web',
    'transitioning-between-2-different-elements-with-flip',
  ],
  [
    'building-a-blog-with-next-preact-tailwind',
    'writing-your-own-css-in-js-library',
    'web-security-implications-of-3rd-party-resources',
  ],
];

export const getPostBySlug = async (slug: string) => {
  const directory = path.join(process.cwd(), 'src/pages/posts');
  const post = await getPost(path.join(directory, slug, 'index.mdx'));
  const similar = topics.filter((group) => group.includes(slug)).flat();
  const candidates = fs
    .readdirSync(directory)
    .filter((other) => other !== slug)
    .map((other) => {
      const content = getMDXContent(
        path.join(directory, other, 'index.mdx'),
        true,
      );
      const shared = getTagsInFrontMatter(content).filter((tag) =>
        post.metadata.tags.includes(tag),
      );
      return {
        content,
        link: '/posts/' + other,
        topic: similar.includes(other),
        shared: shared.length,
        date: getDateInFrontMatter(content).getTime(),
      };
    })
    .sort(
      (a, b) =>
        Number(b.topic) - Number(a.topic) ||
        b.shared - a.shared ||
        b.date - a.date,
    );
  const related = await Promise.all(
    candidates.slice(0, 2).map(async ({ content, link }) => {
      const { metadata } = await getPostFromMDXContent(content, link, true);
      const { title, tags, date, readingTime } = metadata;
      return { title, tags, date, readingTime, link, isExternal: false };
    }),
  );
  return { ...post, related };
};

export const getPosts = async ({
  limit,
  onlyPreview = false,
  tags = [],
}: Opts = {}): Promise<Post[]> => {
  const slugs = fs.readdirSync(path.join(process.cwd(), './src/pages/posts'));

  let mdxContents = slugs.map((slug, i) => {
    const mdxPath = path.join(
      process.cwd(),
      './src/pages/posts',
      slug,
      'index.mdx',
    );

    return {
      slugIndex: i,
      content: getMDXContent(mdxPath, onlyPreview),
    };
  });

  mdxContents = mdxContents.sort((a, b) => {
    const aDate = getDateInFrontMatter(a.content);
    const bDate = getDateInFrontMatter(b.content);

    return bDate.getTime() - aDate.getTime();
  });

  if (limit) {
    mdxContents = mdxContents.slice(0, limit);
  }

  if (tags.length > 0) {
    mdxContents = mdxContents.filter((m) => {
      const postTags = getTagsInFrontMatter(m.content);

      return tags.some((tag) => postTags.includes(tag));
    });
  }

  const posts = await Promise.all(
    mdxContents.map((m) => {
      return getPostFromMDXContent(
        m.content,
        `/posts/${slugs[m.slugIndex]}`,
        onlyPreview,
      );
    }),
  );

  return posts;
};
