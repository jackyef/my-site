import { type JSX } from 'react';
import Image from 'next/image';

import { Flip } from '@/lib/flip/react';

export type Props = {
  flipId?: string;
  onLinkClick?: () => void;
  invertOnly?: boolean;
};

export const ProfileCard = ({
  flipId,
  onLinkClick,
  invertOnly = false,
}: Props) => {
  const renderWithWrapper = (component: JSX.Element) => {
    if (flipId) {
      return (
        <Flip
          id={flipId as string}
          // Do not animate the inversion, for demo purposes
          animateFunction={invertOnly ? () => {} : undefined}
        >
          {component}
        </Flip>
      );
    }

    return component;
  };

  return (
    <div className="flex justify-start shadow-md bg-(--color-bg-panel) rounded-lg p-4 w-[400px] max-w-full gap-3">
      {renderWithWrapper(
        <Image
          className="w-[60px] h-[60px] rounded-full m-0"
          width={60}
          height={60}
          alt="profile picture"
          src="https://avatars.githubusercontent.com/u/7252454?v=4"
          sizes="60px"
        />,
      )}
      <div className="leading-5 text-(--color-ink-2)">
        <a
          className="font-semibold cursor-pointer text-(--color-ink)"
          onClick={onLinkClick}
        >
          Jacky Efendi
        </a>
        <div className="text-(--color-ink-3) mt-1 mb-2">@jackyef__</div>
        <div>
          Code web-related stuff. I sometimes tweet about tech and career, other
          times about all random thoughts in adulting life.
        </div>
      </div>
    </div>
  );
};
