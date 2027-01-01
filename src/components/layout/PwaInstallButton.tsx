import { DownloadIcon } from 'lucide-react';

import { Button } from '@/components/common/Button';

export function PwaInstallButton({
  install,
  compact = false,
}: {
  install: () => void;
  compact?: boolean;
}) {
  return (
    <Button
      type="button"
      size={compact ? 'icon' : 'sm'}
      variant="secondary"
      onClick={install}
      aria-label="Install app"
      title="Install app"
      className={compact ? undefined : 'w-full'}
    >
      <DownloadIcon aria-hidden />
      {!compact && 'Install app'}
    </Button>
  );
}
