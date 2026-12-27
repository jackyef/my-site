let canvas: HTMLElement | null = null;

export function bindSceneCursor(element: HTMLElement | null) {
  canvas = element;
}

export function setSceneCursor(hovering: boolean) {
  if (canvas) canvas.style.cursor = hovering ? 'pointer' : '';
}
