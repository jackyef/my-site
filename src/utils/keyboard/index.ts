export const getPlatformMetaKey = () => {
  if (typeof window === 'undefined') return 'Ctrl';

  const nav = window.navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const platform = nav.platform || nav.userAgentData?.platform || '';
  return /mac|iphone|ipad|ipod/i.test(platform) ? 'Cmd' : 'Ctrl';
};
