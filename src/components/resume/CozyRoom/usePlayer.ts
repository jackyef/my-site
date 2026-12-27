import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';

import { avatarPosition, AVATAR_REST_SPOT } from './avatarState';
import type { SectionId } from './hotspots';

// Ground footprints in workshop coordinates, expanded for the player's feet.
// The corners form a small visibility graph for tap-to-walk.
const limit = 3.86;
const blocks = [
  [-3.86, -2.97, -3.86, -2.55], // planter
  [-3.86, -3.13, -0.1, 3.86], // bookcase and planter
  [-1.22, 2.76, -3.86, -2.68], // desk
  [-1.22, 0.37, -2.7, -1.48], // desk return
  [0.21, 1.62, -2.72, -1.58], // chair
  [2.76, 3.86, -3.86, -3.04], // cabinet
  [2.89, 3.86, -2.25, -0.95], // planter
  [2.58, 3.86, 1.38, 3.12], // chess table
];

function walkable(x: number, z: number) {
  return (
    Math.abs(x) <= limit &&
    Math.abs(z) <= limit &&
    !blocks.some(
      ([left, right, back, front]) =>
        x >= left && x <= right && z >= back && z <= front,
    )
  );
}

const corners = blocks
  .flatMap(([left, right, back, front]) =>
    [left - 0.035, right + 0.035].flatMap((x) =>
      [back - 0.035, front + 0.035].map((z) => new Vector3(x, 0, z)),
    ),
  )
  .filter((p) => walkable(p.x, p.z));

function clearPath(a: Vector3, b: Vector3) {
  const dx = b.x - a.x || 1e-10;
  const dz = b.z - a.z || 1e-10;
  return !blocks.some(([left, right, back, front]) => {
    const x0 = (left - a.x) / dx,
      x1 = (right - a.x) / dx;
    const z0 = (back - a.z) / dz,
      z1 = (front - a.z) / dz;
    return (
      Math.max(0, Math.min(x0, x1), Math.min(z0, z1)) <=
      Math.min(1, Math.max(x0, x1), Math.max(z0, z1))
    );
  });
}

// Dijkstra runs only on a floor click, never on the animation loop.
function route(from: Vector3, to: Vector3) {
  if (!walkable(to.x, to.z)) return [];
  if (clearPath(from, to)) return [to];
  const nodes = [from, to, ...corners];
  const cost = nodes.map(() => Infinity);
  const previous: number[] = [];
  const pending = new Set(nodes.keys());
  cost[0] = 0;
  while (pending.size) {
    let i = -1;
    for (const j of pending) if (cost[j] < (cost[i] ?? Infinity)) i = j;
    if (i < 0) return [];
    if (i === 1) {
      const path: Vector3[] = [];
      for (let j = 1; j !== 0; j = previous[j]) path.unshift(nodes[j]);
      return path;
    }
    pending.delete(i);
    for (const j of pending) {
      const next = cost[i] + nodes[i].distanceTo(nodes[j]);
      if (next < cost[j] && clearPath(nodes[i], nodes[j])) {
        cost[j] = next;
        previous[j] = i;
      }
    }
  }
  return [];
}

function nearbySection({ x, z }: Vector3): SectionId | null {
  if (x < -2.1 && z > 0 && z < 3.15) return 'writing';
  if (z < -1.84 && x > 2.05) return 'career';
  if (z < -0.94 && x >= 0.35 && x < 2.16) return 'projects';
  if (z < -0.92 && x > -2.12 && x < 0.35) return 'contact';
  return null;
}

type Controls = {
  enabled: boolean;
  keyboardFocus: boolean;
  resetSignal: number;
  onSelect: (section: SectionId) => void;
};

const WALK_SPEED = 1.75;
const WINDUP = 0.12;
const AIR_TIME = 0.58;
const RECOVERY = 0.19;
const JUMP_DURATION = WINDUP + AIR_TIME + RECOVERY;

const keys = [
  'w',
  'a',
  's',
  'd',
  'arrowup',
  'arrowleft',
  'arrowdown',
  'arrowright',
];

export function usePlayer({
  enabled,
  keyboardFocus,
  resetSignal,
  onSelect,
}: Controls) {
  const player = useMemo(
    () => ({
      position: AVATAR_REST_SPOT.clone(),
      heading: 0.68,
      step: 0,
      shift: false,
      control: false,
      jumpTime: JUMP_DURATION,
      jump: 0,
      compression: 0,
      crouch: 0,
      sprinting: false,
      path: [] as Vector3[],
      pressed: new Set<string>(),
    }),
    [],
  );
  const focused = useRef(keyboardFocus);
  useLayoutEffect(() => {
    focused.current = keyboardFocus;
  }, [keyboardFocus]);
  const direction = useMemo(() => new Vector3(), []);
  const [near, setNear] = useState<SectionId | null>(null);
  const [goal, setGoal] = useState<Vector3 | null>(null);
  const current = useRef<SectionId | null>(null);

  useLayoutEffect(() => {
    player.position.copy(AVATAR_REST_SPOT);
    avatarPosition.copy(player.position);
    player.heading = 0.68;
    player.step = 0;
    player.shift = player.control = false;
    player.jumpTime = JUMP_DURATION;
    player.jump = player.compression = player.crouch = 0;
    player.path = [];
    player.pressed.clear();
    setGoal(null);
  }, [player, resetSignal]);

  useEffect(() => {
    const release = () => {
      player.pressed.clear();
      player.shift = player.control = false;
    };
    if (!enabled) {
      player.path = [];
      player.jumpTime = JUMP_DURATION;
      setGoal(null);
      return;
    }
    function down(event: KeyboardEvent) {
      if (
        event.metaKey ||
        event.altKey ||
        (event.target instanceof HTMLElement &&
          event.target.closest(
            'input,select,textarea,[contenteditable=true],[role=dialog]',
          ))
      )
        return;
      const key = event.key.toLowerCase();
      if (key === 'shift' || key === 'control') {
        if (key === 'shift') player.shift = true;
        else player.control = true;
        return;
      }
      if (event.ctrlKey && !keys.includes(key)) return;
      if (key === ' ') {
        if (
          event.target instanceof HTMLElement &&
          event.target.closest('button,a,[role=button]')
        )
          return;
        event.preventDefault();
        if (!event.repeat && player.jumpTime >= JUMP_DURATION)
          player.jumpTime = 0;
        return;
      }
      if (key === 'e' && !event.repeat && current.current) {
        onSelect(current.current);
        return;
      }
      if (
        !keys.includes(key) ||
        (key.startsWith('arrow') && !focused.current && !player.control)
      )
        return;
      event.preventDefault();
      player.pressed.add(key);
      if (player.path.length) {
        player.path = [];
        setGoal(null);
      }
    }
    function up(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      if (key === 'shift') player.shift = false;
      if (key === 'control') player.control = false;
      player.pressed.delete(key);
    }
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', release);
    return () => {
      release();
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', release);
    };
  }, [enabled, onSelect, player]);

  useFrame(({ camera }, delta) => {
    const { position: p, pressed, path } = player;
    const dt = Math.min(delta, 0.066);
    // Keep the jump separate from the ground path so landing doesn't
    // change the destination or let the player pass through furniture.
    player.jumpTime = Math.min(JUMP_DURATION, player.jumpTime + dt);
    const flight = player.jumpTime - WINDUP;
    const t = Math.min(1, Math.max(0, flight / AIR_TIME));
    // Compress before launch, then absorb the landing with a faster
    // downstroke and slower recovery.
    const landing = Math.max(0, (flight - AIR_TIME) / RECOVERY);
    player.compression =
      flight < 0
        ? 0.085 * Math.sin((Math.PI * player.jumpTime) / WINDUP)
        : 0.115 * Math.sin(Math.PI * Math.sqrt(landing));
    player.jump = 4 * t * (1 - t);
    const crouching =
      enabled && player.control && player.jumpTime === JUMP_DURATION;
    player.crouch +=
      (Number(crouching) - player.crouch) * (1 - Math.exp(-20 * dt));
    player.sprinting = player.shift && !crouching;
    const speed =
      WALK_SPEED * (crouching ? 0.48 : player.sprinting ? 1.8 : 1) * dt;
    const x = p.x,
      z = p.z;
    if (enabled && pressed.size) {
      const held = (a: string, b: string) =>
        Number(pressed.has(a) || pressed.has(b));
      const right = held('d', 'arrowright') - held('a', 'arrowleft');
      const forward = held('w', 'arrowup') - held('s', 'arrowdown');
      camera.getWorldDirection(direction).setY(0).normalize();
      const scale = speed / Math.max(1, Math.hypot(right, forward));
      const dx = (forward * direction.x - right * direction.z) * scale;
      const dz = (forward * direction.z + right * direction.x) * scale;
      // Slide along furniture when only one axis is blocked.
      if (walkable(x + dx, z)) p.x += dx;
      if (walkable(p.x, z + dz)) p.z += dz;
    } else if (enabled && path.length) {
      const distance = p.distanceTo(path[0]);
      if (distance <= speed) {
        p.copy(path.shift()!);
        if (!path.length) setGoal(null);
      } else p.lerp(path[0], speed / distance);
    }
    player.step = Math.hypot(p.x - x, p.z - z);
    if (player.step > 0) player.heading = Math.atan2(p.x - x, p.z - z);
    avatarPosition.copy(p);
    const section = nearbySection(p);
    if (section !== current.current) {
      current.current = section;
      setNear(section);
    }
  });

  function walkTo(point: Vector3) {
    const dest = new Vector3(point.x, 0, point.z);
    const path = route(player.position, dest);
    if (!enabled || !path.length) return;
    player.pressed.clear();
    player.path = path;
    setGoal(dest);
  }
  return { player, walkTo, near, goal };
}
