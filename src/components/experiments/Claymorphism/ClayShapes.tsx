import { useClayCss } from './useClayCss';

export const defaults = { angle: 60, elevation: 48, color: '#733b19' };

export function useShadow({ angle, elevation, color }: typeof defaults) {
  return useClayCss({
    lightAngle: (angle * Math.PI) / 180,
    elevation: elevation / 100,
    baseShadowColors: {
      red: parseInt(color.slice(1, 3), 16),
      green: parseInt(color.slice(3, 5), 16),
      blue: parseInt(color.slice(5, 7), 16),
    },
  });
}

export function ClayShapes({
  boxShadow,
  large = false,
}: {
  boxShadow: string;
  large?: boolean;
}) {
  return (
    <div
      aria-hidden
      className="flex items-center gap-[.2em]"
      style={{ fontSize: large ? 'clamp(84px, 27vw, 144px)' : '80px' }}
    >
      <span
        className="size-[.6em] rounded-full bg-[#ffe9af]"
        style={{ boxShadow }}
      />
      <span
        className="size-[1em] rounded-[32.5%] bg-[#f9b581] -rotate-12"
        style={{ boxShadow }}
      />
      <span
        className="size-[.45em] rounded-[33%] bg-[#fff4dc] rotate-12"
        style={{ boxShadow }}
      />
    </div>
  );
}
