import type { SectionId } from './CozyRoom/hotspots';

/** Lightweight labels for hotspot chrome — keep out of the heavy sections module. */
export const SECTION_TITLES: Record<SectionId, string> = {
  about: 'About me',
  career: 'Career',
  projects: 'Projects',
  writing: 'Selected writing',
  contact: 'Say hello',
};
