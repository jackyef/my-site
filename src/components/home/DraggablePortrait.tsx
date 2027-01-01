import { useRef, type ReactNode } from 'react';

const arrows = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function DraggablePortrait({ children }: { children: ReactNode }) {
  const piece = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);

  function move(x: number, y: number) {
    const head = piece.current!;
    const bounds = box.current!;
    // The handle hugs the visible head, excluding the transparent canvas edges.
    const grip = handle.current!;
    const left = bounds.offsetLeft - grip.offsetLeft;
    const top = bounds.offsetTop - grip.offsetTop;
    const right = left + bounds.offsetWidth - grip.offsetWidth;
    const bottom = top + bounds.offsetHeight - grip.offsetHeight;
    const dx = Math.max(left, Math.min(right, x));
    const dy = Math.max(top, Math.min(bottom, y));
    bounds.toggleAttribute(
      'data-contact',
      dx === left || dx === right || dy === top || dy === bottom,
    );
    head.style.translate = dx + 'px ' + dy + 'px';
  }

  function release() {
    drag.current = null;
    box.current?.removeAttribute('data-contact');
    piece.current?.removeAttribute('data-dragging');
    piece.current?.style.removeProperty('translate');
  }

  return (
    <>
      <div ref={box} className="portrait-bounds" aria-hidden />
      <div ref={piece} className="portrait-piece">
        {children}
        <button
          ref={handle}
          type="button"
          className="portrait-grip"
          aria-label="Move portrait with drag or arrow keys"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0 || drag.current) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            const head = piece.current!;
            // Pick up from the current position even during the return spring.
            const origin = head.parentElement!.getBoundingClientRect();
            const rect = head.getBoundingClientRect();
            const x = rect.left - origin.left;
            const y = rect.top - origin.top;
            drag.current = {
              id: event.pointerId,
              x: event.clientX - x,
              y: event.clientY - y,
            };
            head.dataset.dragging = '';
            move(x, y);
          }}
          onPointerMove={(event) => {
            const start = drag.current;
            if (start?.id !== event.pointerId) return;
            move(event.clientX - start.x, event.clientY - start.y);
          }}
          onLostPointerCapture={release}
          onKeyDown={(event) => {
            if (
              !Object.prototype.hasOwnProperty.call(arrows, event.key) ||
              drag.current
            )
              return;
            event.preventDefault();
            const [x, y] = arrows[event.key as keyof typeof arrows];
            move(x * box.current!.offsetWidth, y * box.current!.offsetHeight);
          }}
          onKeyUp={(event) => {
            if (Object.prototype.hasOwnProperty.call(arrows, event.key))
              release();
          }}
          onBlur={release}
        />
      </div>
    </>
  );
}
