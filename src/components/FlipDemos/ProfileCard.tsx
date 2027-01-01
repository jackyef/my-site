import { type JSX } from 'react';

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
    <div className="flex justify-start shadow-md bg-(--color-surface-raised) rounded-lg p-4 w-[400px] max-w-full gap-3">
      {renderWithWrapper(
        <img
          loading="lazy"
          className="w-[60px] h-[60px] rounded-full m-0"
          width="60px"
          height="60px"
          alt="profile picture"
          src="https://avatars.githubusercontent.com/u/7252454?v=4"
        />,
      )}
      <div className="leading-5 text-(--color-content-secondary)">
        <a
          className="font-semibold cursor-pointer text-(--color-content-primary)"
          onClick={onLinkClick}
        >
          Jacky Efendi
        </a>
        <div className="text-(--color-content-tertiary) mt-1 mb-2">
          @jackyef__
        </div>
        <div>
          Code web-related stuff. I sometimes tweet about tech and career, other
          times about all random thoughts in adulting life.
        </div>
      </div>
    </div>
  );
};
