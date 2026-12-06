import {
  MicIcon,
  PaletteIcon,
  SlidersHorizontalIcon,
  SquareCodeIcon,
  type LucideIcon,
} from 'lucide-react';

import {
  EXPERIMENT_LIST,
  experimentHref,
  getExperiment,
  type ExperimentMeta,
} from './list';

export type { ExperimentMeta };
export { EXPERIMENT_LIST, experimentHref, getExperiment };

export interface Experiment extends ExperimentMeta {
  icon: LucideIcon;
}

const ICONS: Record<string, LucideIcon> = {
  'ballistic-slider': SlidersHorizontalIcon,
  playground: SquareCodeIcon,
  'speech-to-text': MicIcon,
  claymorphism: PaletteIcon,
};

/**
 * The Lab: every experiment on this site, newest first.
 *
 * Hub cards need icons; command palette and page meta read `list.ts` so they
 * do not pull Lucide into shared chrome.
 */
export const EXPERIMENTS: readonly Experiment[] = EXPERIMENT_LIST.map(
  (experiment) => {
    const icon = ICONS[experiment.slug];
    if (!icon) {
      throw new Error(`Missing icon for experiment slug: ${experiment.slug}`);
    }
    return { ...experiment, icon };
  },
);
