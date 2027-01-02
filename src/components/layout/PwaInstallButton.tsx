import { DownloadIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export function PwaInstallButton({ onInstall }: { onInstall?: () => void }) {
  return (
    <AnimatePresence>
      {onInstall && (
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          whileTap={{ scale: 0.97 }}
          onClick={onInstall}
          title="Install PWA"
          aria-label="Install PWA"
          className="flex items-center justify-center text-center gap-2 w-full px-[10px] py-[7px] rounded-lg bg-(--color-accent-xl) border border-(--color-accent-l) text-(--color-accent-text) text-[13px] font-medium cursor-pointer font-[inherit] transition-[background,border-color] duration-[130ms] hover:bg-(--color-accent-l)"
        >
          <DownloadIcon size={15} aria-hidden="true" className="shrink-0" />
          <span className="hidden lg:block">Install PWA</span>
          {/* Spacer div to achieve better visual balance. */}
          <div className="hidden lg:block invisible h-px w-2" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
