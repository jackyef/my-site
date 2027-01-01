import { PauseIcon, PlayIcon } from 'lucide-react';

import { Button } from '@/components/common/Button';

interface Props {
  isPlaying: boolean;
  onPause: () => void;
  onPlay: () => void;
  isDisabled?: boolean;
}

export const PlayPauseButton = ({
  isPlaying,
  onPause,
  onPlay,
  isDisabled = false,
}: Props) => {
  const Icon = isPlaying ? PauseIcon : PlayIcon;
  return (
    <Button
      size="icon"
      aria-label={isPlaying ? 'Pause' : 'Play'}
      disabled={isDisabled}
      onClick={isPlaying ? onPause : onPlay}
    >
      <Icon fill="currentColor" aria-hidden />
    </Button>
  );
};
