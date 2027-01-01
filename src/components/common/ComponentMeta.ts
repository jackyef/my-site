export interface ComponentMeta {
  component: string;
  usage: string;
  tokens: readonly string[];
  whenNotToUse: readonly { when: string; why: string; instead: string }[];
  limits: {
    maxLabelChars?: number;
    maxPerView?: { prop: string; value: string; max: number };
  };
  aliases: readonly string[];
  replaces: readonly string[];
  example: string;
  allowedClasses?: readonly string[];
  allowedStyles?: readonly (keyof React.CSSProperties)[];
}

export const layoutStyles = [
  'top',
  'margin',
  'marginTop',
  'marginBottom',
  'marginInline',
  'width',
  'minWidth',
  'maxWidth',
  'flex',
  'flexGrow',
  'flexShrink',
  'alignSelf',
] as const;
export type LayoutStyle = Pick<
  React.CSSProperties,
  (typeof layoutStyles)[number]
>;
