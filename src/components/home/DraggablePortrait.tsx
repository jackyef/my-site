import { useEffect, useRef, type ReactNode, type RefObject } from 'react';

import type { PortraitMotion } from './portraitMotion';

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const clamp = (value: number, limit: number) =>
  Math.max(-limit, Math.min(limit, value));

export function DraggablePortrait({
  children,
  config,
}: {
  children: ReactNode;
  config: RefObject<PortraitMotion>;
}) {
  const piece = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const head = piece.current!;
    const grip = handle.current!;
    const bounds = box.current!;
    const stage = head.closest('.hero-intro')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    let contactUntil = 0;
    // Positions and velocities are in portrait widths and widths per second.
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      angle = 0,
      spin = 0;
    let momentum = 1;
    let drag: {
      id: number;
      x: number;
      y: number;
      armX: number;
      armY: number;
      time: number;
    } | null = null;

    function draw(contact: boolean) {
      head.style.translate = x * 100 + '% ' + y * 100 + '%';
      head.style.setProperty('--roll', angle + 'rad');
      bounds.toggleAttribute('data-contact', contact);
      head.dispatchEvent(
        new CustomEvent('portraitvelocity', { detail: { vx, vy } }),
      );
    }

    function limits() {
      const size = head.offsetWidth;
      const left = (bounds.offsetLeft - grip.offsetLeft) / size;
      const top = (bounds.offsetTop - grip.offsetTop) / size;
      const right = left + (bounds.offsetWidth - grip.offsetWidth) / size;
      const bottom = top + (bounds.offsetHeight - grip.offsetHeight) / size;
      return { left, top, right, bottom };
    }

    function place(nextX: number, nextY: number) {
      const { left, top, right, bottom } = limits();
      x = Math.max(left, Math.min(right, nextX));
      y = Math.max(top, Math.min(bottom, nextY));
      draw(x === left || x === right || y === top || y === bottom);
    }

    function tick(now: number) {
      const elapsed = Math.max(0.001, Math.min((now - last) / 1000, 0.05));
      last = now;
      // Substep to keep the grab spring and wall impulses stable on slow frames.
      const steps = Math.max(1, Math.ceil(elapsed * 120));
      const dt = elapsed / steps;
      const { left, top, right, bottom } = limits();
      let contact = false;
      for (let i = 0; i < steps; i++) {
        if (drag) {
          const ax =
            (Math.max(left, Math.min(right, drag.x)) - x) * 650 - vx * 34;
          const ay =
            (Math.max(top, Math.min(bottom, drag.y)) - y) * 650 - vy * 34;
          vx = clamp(vx + ax * dt, 4);
          vy = clamp(vy + ay * dt, 4);
          spin += (drag.armX * ay - drag.armY * ax + 0.16 * ax) * 4 * dt;
        } else {
          const decay = Math.exp((-2.6 * dt) / momentum);
          vx *= decay;
          vy *= decay;
        }
        const rebound = drag ? 0.45 : 1 - 0.26 / momentum;
        x += vx * dt;
        y += vy * dt;

        // Normal velocity rebounds, while tangential friction turns the head.
        if (vx && (x <= left || x >= right)) {
          const side = x <= left ? -1 : 1;
          x = side < 0 ? left : right;
          spin -= side * vy * 0.85;
          vx *= -rebound;
          contact = true;
        }
        if (vy && (y <= top || y >= bottom)) {
          const side = y <= top ? -1 : 1;
          y = side < 0 ? top : bottom;
          spin += side * vx * 0.85;
          vy *= -rebound;
          contact = true;
        }
        spin = clamp(spin - (angle * 38 + spin * 5) * dt, 8);
        angle += spin * dt;
      }
      if (contact) contactUntil = now + 105;
      const idle = Math.hypot(vx, vy, spin, angle * 6) < 0.015;
      if (idle) {
        vx = vy = spin = angle = 0;
        if (drag) {
          x = Math.max(left, Math.min(right, drag.x));
          y = Math.max(top, Math.min(bottom, drag.y));
        }
      }
      draw(
        contact ||
          now < contactUntil ||
          (!!drag && (x === left || x === right || y === top || y === bottom)),
      );
      frame = !idle || now < contactUntil ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function grab(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || drag) return;
      grip.setPointerCapture(event.pointerId);
      const rect = grip.getBoundingClientRect();
      drag = {
        id: event.pointerId,
        x,
        y,
        time: event.timeStamp,
        armX: (event.clientX - rect.left - rect.width / 2) / head.offsetWidth,
        armY: (event.clientY - rect.top - rect.height / 2) / head.offsetWidth,
      };
      vx = vy = 0;
    }

    function pull(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return;
      const rect = head.parentElement!.getBoundingClientRect();
      drag.x = clamp(
        (event.clientX - rect.left) / rect.width - 0.5 - drag.armX,
        0.55,
      );
      drag.y = clamp(
        (event.clientY - rect.top) / rect.height - 0.455 - drag.armY,
        0.68,
      );
      drag.time = event.timeStamp;
      if (reduced.matches) {
        place(drag.x, drag.y);
        return;
      }
      wake();
    }

    function release(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      // A quick flick may start and finish between two animation frames.
      if (
        !reduced.matches &&
        event.type === 'pointerup' &&
        event.timeStamp - drag.time < 85
      ) {
        momentum = config.current.throwMomentum / 100;
        const boost = Math.sqrt(momentum);
        vx = clamp(vx + 12 * (drag.x - x), 4) * boost;
        vy = clamp(vy + 12 * (drag.y - y), 4) * boost;
        spin += 3 * (drag.armX * vy - drag.armY * vx) + vx * 0.55;
      }
      drag = null;
      if (reduced.matches) draw(false);
      else wake();
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = contactUntil = x = y = vx = vy = spin = angle = 0;
      drag = null;
      draw(false);
    }

    function nudge(event: KeyboardEvent) {
      if (event.key === 'Escape') reset();
      if (!Object.prototype.hasOwnProperty.call(arrows, event.key) || drag)
        return;
      event.preventDefault();
      const [dx, dy] = arrows[event.key];
      if (reduced.matches) {
        place(x + dx * 0.08, y + dy * 0.08);
        return;
      }
      momentum = 1;
      vx = dx * 2;
      vy = dy * 2;
      spin = dx * 4 - dy * 2;
      wake();
    }

    const observer = new MutationObserver(reset);
    observer.observe(stage, { attributeFilter: ['data-ripple'] });
    const controller = new AbortController();
    const { signal } = controller;
    grip.addEventListener('pointerdown', grab, { signal });
    grip.addEventListener('pointermove', pull, { signal });
    grip.addEventListener('pointerup', release, { signal });
    grip.addEventListener('lostpointercapture', release, { signal });
    grip.addEventListener('keydown', nudge, { signal });
    reduced.addEventListener('change', reset, { signal });
    return () => {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [config]);

  return (
    <>
      <div ref={box} className="portrait-bounds" aria-hidden />
      <div ref={piece} className="portrait-piece">
        <div className="portrait-shadow" aria-hidden />
        <div className="portrait-body">{children}</div>
        <button
          ref={handle}
          type="button"
          className="portrait-grip"
          aria-label="Move portrait with drag or arrow keys"
        />
      </div>
    </>
  );
}
