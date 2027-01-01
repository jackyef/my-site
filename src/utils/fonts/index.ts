// Keep DEFAULT_PAIRING_ID in sync with the root tokens in DESIGN.md.
export { fontsClasses } from './faces';

export {
  DEFAULT_PAIRING_ID,
  FONT_PAIRINGS,
  PAIRING_IDS,
  getPairing,
  isPairingId,
} from './pairings';

export type { FontPairing, PairingId } from './pairings';

/** localStorage key holding the visitor's chosen pairing. */
export const FONT_STORAGE_KEY = 'font';

/** Attribute on <html> that selects the pairing's CSS block. */
export const FONT_ATTRIBUTE = 'data-type-pairing';
