export const width = 400;

// Fixed launch speed with v²/g equal to one track. Horizontal speed is
// constant, so the same parabola describes the aim guide and every frame.
export function trajectory(degrees: number) {
  if (!Number.isFinite(degrees)) degrees = 0;
  const angle = (degrees * Math.PI) / 180;
  const range = degrees === 90 ? 0 : width * Math.sin(2 * angle);
  const peak = (width * Math.sin(angle) ** 2) / 2;
  return {
    positionAt(t: number) {
      return { x: range * t, y: 4 * peak * t * (1 - t) };
    },
    range,
    peak,
    volume: Math.round((100 * range) / width),
    duration: 780 * Math.sin(angle),
  };
}
