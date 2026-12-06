/**
 * Experiment metadata without Lucide icons — safe for command-palette and
 * other shared chrome that only needs titles, links, and search terms.
 */

export interface ExperimentMeta {
  slug: string;
  /** Page `<h1>` and meta tags — can be longer and more descriptive */
  title: string;
  /** Hub card and command palette label */
  label: string;
  description: string;
  date: string;
  /** Extra command-palette search terms that aren't in the title/description */
  searchTerm?: string;
}

export const EXPERIMENT_LIST: readonly ExperimentMeta[] = [
  {
    slug: 'ballistic-slider',
    title: 'Ballistic Slider',
    label: 'Ballistic Slider',
    description: 'A slider with some ballistic physics baked in.',
    date: '2024-03-10T09:45:30.326Z',
    searchTerm: 'absurd ui physics drag aim',
  },
  {
    slug: 'playground',
    title: 'Code playground',
    label: 'Code playground',
    description:
      'A playground for testing code snippets with framer-motion and tailwind css',
    date: '2023-07-05T09:45:30.326Z',
    searchTerm: 'editor sandbox repl',
  },
  {
    slug: 'speech-to-text',
    title: 'Speech-to-text with Web Speech API',
    label: 'Speech-to-text',
    description:
      "Speech-to-text demo using the Web Speech API's SpeechRecognition",
    date: '2022-04-13T06:43:37.680Z',
    searchTerm: 'voice dictation microphone',
  },
  {
    slug: 'claymorphism',
    title: 'Claymorphism-style CSS generator',
    label: 'Claymorphism',
    description: 'Play around and generate claymorphism-style CSS!',
    date: '2021-12-22T09:45:30.326Z',
    searchTerm: 'css generator shadow clay',
  },
];

export const experimentHref = (slug: string) => `/experiments/${slug}`;

/**
 * Throws rather than returning `undefined` so a renamed slug fails the build
 * on the page that owns it, instead of rendering a page with empty meta tags.
 */
export const getExperiment = (slug: string): ExperimentMeta => {
  const experiment = EXPERIMENT_LIST.find((item) => item.slug === slug);

  if (!experiment) {
    throw new Error(`Unknown experiment slug: ${slug}`);
  }

  return experiment;
};
