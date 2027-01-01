import { animate } from 'motion';

export const defaults = {
  travelMs: 1620,
  easePower: 2.9,
  bendPercent: 8,
  bandPercent: 33,
  growthPercent: 22,
  growMs: 280,
  stiffness: 840,
  damping: 17,
  throwMomentum: 140,
};

export type PortraitMotion = typeof defaults;

// The baked head stores depth in red and grazing edges in green. Project
// the grid at 40% of the original paper pitch. Keep the same density ratio
// on smaller portraits, where the old pitch was capped at 1/4.5 of the width.
function drawGrid(src: Uint8ClampedArray, size: number, ratio: number) {
  const step = 0.4 * Math.min(32 * ratio, size / 4.5);
  const distance = (p: number) => Math.abs(p - Math.round(p / step) * step);
  for (let i = 0; i < size * size; i++) {
    const index = 4 * i;
    if (!src[index + 3]) continue;
    const depth = (src[index] / 255 - 0.62) * size;
    const x = (i % size) - size / 2 + 0.28 * depth;
    const y = Math.floor(i / size) - size / 2 + 0.24 * depth;
    const line = Math.max(
      0,
      Math.min(1, 1 - Math.min(distance(x), distance(y)) / ratio),
    );
    src[index + 3] *=
      0.06 + Math.max(0.85 * line, (0.92 * src[index + 1]) / 255);
  }
}

// Sample the blueprint along rays from the impact. Only the band immediately
// behind the crest is displaced, so the rest of the drawing stays registered.
function gridPainter(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  settings: PortraitMotion,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx || !image.naturalWidth) return;
  const size = canvas.width;
  const ratio = size / width;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(image, 0, 0, size, size);
  const src = ctx.getImageData(0, 0, size, size).data;
  ctx.clearRect(0, 0, size, size);
  drawGrid(src, size, ratio);
  const frame = ctx.createImageData(size, size);
  const distances = new Float32Array(size * size);
  const originX = x * ratio;
  const originY = y * ratio;
  for (let i = 0; i < distances.length; i++) {
    distances[i] = Math.hypot(
      (i % size) - originX,
      Math.floor(i / size) - originY,
    );
  }
  ctx.fillStyle = getComputedStyle(canvas).color;
  const band = (size * settings.bandPercent) / 100;
  const bend = (size * settings.bendPercent) / 100;
  return (radius: number, strength: number) => {
    const crest = radius * ratio;
    for (let i = 0; i < distances.length; i++) {
      const behind = crest - distances[i];
      if (behind < 0) continue;
      let alpha = src[i * 4 + 3];
      if (behind < band) {
        const offset =
          (strength * bend * Math.sin((Math.PI * behind) / band) ** 2) /
          distances[i];
        const col = i % size;
        const row = Math.floor(i / size);
        const u = col - (col - originX) * offset;
        const v = row - (row - originY) * offset;
        const left = Math.floor(u);
        const top = Math.floor(v);
        alpha = 0;
        if (left >= 0 && top >= 0 && left + 1 < size && top + 1 < size) {
          // Interpolate alpha to keep the thin lines smooth at subpixel offsets.
          const a = (top * size + left) * 4 + 3;
          const b = a + size * 4;
          const dx = u - left;
          const dy = v - top;
          alpha =
            (src[a] * (1 - dx) + src[a + 4] * dx) * (1 - dy) +
            (src[b] * (1 - dx) + src[b + 4] * dx) * dy;
        }
      }
      frame.data[i * 4 + 3] = alpha;
    }
    ctx.putImageData(frame, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'source-over';
  };
}

export function playRipple(
  stage: HTMLDivElement,
  face: HTMLDivElement,
  button: HTMLDivElement,
  image: HTMLImageElement,
  settings: PortraitMotion,
) {
  const source = button.getBoundingClientRect();
  const target = face.getBoundingClientRect();
  const bounds = stage.getBoundingClientRect();
  const x = source.left + source.width / 2;
  const y = source.top + source.height / 2;
  const distance = Math.hypot(
    target.left + target.width / 2 - x,
    target.top + target.height / 2 - y,
  );
  const canvas = face.querySelector<HTMLCanvasElement>('.portrait-grid')!;
  let paint = gridPainter(
    canvas,
    image,
    x - target.left,
    y - target.top,
    target.width,
    settings,
  );
  const end = distance + target.width * 0.6;
  stage.style.setProperty('--wave-x', x - bounds.left + 'px');
  stage.style.setProperty('--wave-y', y - bounds.top + 'px');
  stage.style.setProperty('--travel', settings.travelMs + 'ms');
  stage.style.setProperty('--grow-time', settings.growMs + 'ms');
  stage.dataset.ripple = 'true';
  let spring: ReturnType<typeof animate> | undefined;
  const scale = (value: number) => {
    face.style.setProperty('--portrait-scale', String(value));
  };
  const growth = settings.growthPercent / 100;
  const duration = settings.travelMs + settings.growMs;
  // Trigger once on first contact, even if the chosen damping prevents overshoot.
  function land() {
    if (stage.dataset.landed) return;
    stage.style.setProperty(
      '--impact-x',
      target.left + target.width / 2 - bounds.left + 'px',
    );
    stage.style.setProperty(
      '--impact-y',
      target.top + target.height / 2 - bounds.top + 'px',
    );
    stage.style.setProperty('--impact-size', target.width + 'px');
    stage.dataset.landed = 'true';
  }
  const wave = animate(0, duration, {
    delay: 0.06,
    duration: duration / 1000,
    ease: 'linear',
    onUpdate(ms) {
      const progress = Math.min(ms / settings.travelMs, 1);
      const radius = end * (1 - (1 - progress) ** settings.easePower);
      stage.style.setProperty('--wave-radius', radius + 'px');
      if (radius > distance - target.width * 0.72 && progress < 1)
        paint?.(radius, Math.min(1, (1 - progress) * 4));
      if (progress === 1) {
        paint?.(end, 0);
        paint = undefined;
        const t = (ms - settings.travelMs) / settings.growMs;
        scale(1 + growth * t * t * (3 - 2 * t));
      }
    },
    onComplete() {
      stage.dataset.solid = 'true';
      spring = animate(1 + growth, 1, {
        type: 'spring',
        stiffness: settings.stiffness,
        damping: settings.damping,
        onUpdate(value) {
          scale(value);
          if (value <= 1.005) land();
        },
        onComplete: () => {
          land();
          face.style.removeProperty('--portrait-scale');
        },
      });
    },
  });
  return () => {
    wave.stop();
    spring?.stop();
    face.style.removeProperty('--portrait-scale');
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    delete stage.dataset.ripple;
    delete stage.dataset.solid;
    delete stage.dataset.landed;
    stage.style.removeProperty('--wave-radius');
  };
}
