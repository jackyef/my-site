import type { layoutStyles } from './layout-styles.mjs';

export type LayoutStyle = Pick<
  React.CSSProperties,
  (typeof layoutStyles)[number]
>;

export interface ComponentMeta {
  component: string;
  example: string;
  source: string;
  aliases: string[];
  replaces: string[];
  whenNotToUse: { when: string; why: string; instead: string }[];
  limits: {
    maxLabelChars?: number;
    maxPerView?: { prop: string; value: string; max: number };
  };
  reviewPattern?: { tags: string[]; all: string[]; reason: string };
  reviewPerFile?: {
    prop: string;
    value: string;
    defaultValue: string;
    max: number;
  };
  allowedClasses?: string[];
  allowedStyles?: string[];
}
