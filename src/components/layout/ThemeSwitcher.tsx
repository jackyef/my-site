import { CircleDotIcon, MoonIcon, SunIcon } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { SegmentedControl } from '@/components/common/SegmentedControl';

import { Theme } from '@/hooks/useTheme';

interface ThemeSwitcherProps {
  theme: Theme | null;
  onThemeChange: (t: Theme) => void;
  compact?: boolean;
}

const THEME_OPTIONS: {
  value: Theme;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    value: 'light',
    label: 'Light',
    icon: <SunIcon size={13} aria-hidden="true" />,
  },
  {
    value: 'dim',
    label: 'Dim',
    icon: <MoonIcon size={13} aria-hidden="true" />,
  },
  {
    value: 'dark',
    label: 'Dark',
    icon: <CircleDotIcon size={13} aria-hidden="true" />,
  },
];

const THEME_ORDER: Theme[] = ['light', 'dim', 'dark'];

export function ThemeSwitcher({
  theme,
  onThemeChange,
  compact,
}: ThemeSwitcherProps) {
  if (compact) {
    const currentOption = theme
      ? (THEME_OPTIONS.find((o) => o.value === theme) ?? THEME_OPTIONS[0])
      : THEME_OPTIONS[0];
    const cycleTheme = () => {
      const current = theme ?? 'light';
      const next =
        THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length];
      onThemeChange(next);
    };
    return (
      <Button
        variant="secondary"
        size="icon"
        onClick={cycleTheme}
        title="Cycle theme"
        aria-label={
          theme ? `Current theme: ${theme}. Click to cycle.` : 'Cycle theme'
        }
      >
        {currentOption.icon}
      </Button>
    );
  }

  return (
    <SegmentedControl
      size="touch"
      options={THEME_OPTIONS}
      value={theme}
      onChange={onThemeChange}
      className="theme-control w-full"
      labelClassName="hidden lg:inline"
    />
  );
}
