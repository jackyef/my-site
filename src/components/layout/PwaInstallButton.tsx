import { DownloadIcon } from 'lucide-react';

import { usePwaInstall } from '@/hooks/usePwaInstall';

interface PwaInstallButtonProps {
  variant: 'sidebar' | 'mobile';
}

export function PwaInstallButton({ variant }: PwaInstallButtonProps) {
  const { isReady, trigger } = usePwaInstall();

  if (!isReady) return null;

  if (variant === 'sidebar') {
    return (
      <button
        onClick={() => trigger()}
        title="Install PWA"
        aria-label="Install PWA"
        className="flex items-center justify-center text-center gap-2 w-full px-[10px] py-[7px] rounded-lg bg-(--color-accent-xl) border border-(--color-accent-l) text-(--color-accent-text) text-[13px] font-medium cursor-pointer font-[inherit] transition-[background,border-color] duration-[130ms] hover:bg-(--color-accent-l) animate-[fade-in_0.2s_ease-out] active:scale-[0.97]"
      >
        <DownloadIcon size={15} aria-hidden="true" className="shrink-0" />
        <span className="hidden lg:block">Install PWA</span>
        {/* Spacer div to achieve better visual balance. */}
        <div className="hidden lg:block invisible h-px w-2" />
      </button>
    );
  }

  return (
    <button
      onClick={() => trigger()}
      aria-label="Install app"
      className="fixed bottom-[26px] right-[76px] z-(--z-chrome-panel) flex items-center gap-[6px] px-3 py-[7px] rounded-full bg-(--color-bg-panel) border border-(--color-border) shadow-md text-(--color-accent-text) text-[13px] font-medium cursor-pointer font-[inherit] animate-[fade-in_0.2s_ease-out] active:scale-[0.96]"
    >
      <DownloadIcon size={14} aria-hidden="true" />
      <span>Install</span>
    </button>
  );
}
