import { DownloadIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export function PwaInstallButton({ onInstall }: { onInstall?: () => void }) {
  return (
    <AnimatePresence>
      {onInstall && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          type="button"
          onClick={onInstall}
          title="Install app"
          aria-label="Install app"
          className="flex h-9 pointer-coarse:min-h-11 w-full items-center justify-center lg:justify-start gap-2 px-2 rounded-lg border border-(--color-border) bg-(--color-bg) text-(--color-ink-3) text-[13px] cursor-pointer transition-colors duration-150 hover:bg-(--color-bg-hover) hover:border-(--color-accent-l) hover:text-(--color-ink-2) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-focus-ring)"
        >
          <DownloadIcon size={16} aria-hidden="true" className="shrink-0" />
          <span className="hidden lg:block">Install app</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
