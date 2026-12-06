import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Group,
  Shape,
  Vector3,
} from 'three';

import { AVATAR_REST_SPOT, avatarPosition, setAvatarLive } from './avatarState';
import {
  BRIDGE,
  LENS_CENTER,
  LENS_YAW,
  TEMPLE,
  lensAperture,
  lensOutline,
} from './glassesShape';
import { buildHairSurface } from './hairGeometry';
import { MATERIALS } from './palette';
import { setSceneCursor } from './sceneCursor';
import type { SectionId } from './hotspots';
import { SceneHtml } from './SceneHtml';

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

const expDamp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));

const shapeFrom = (points: Array<[number, number]>) => {
  const shape = new Shape();
  points.forEach(([x, y], i) =>
    i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y),
  );
  shape.closePath();
  return shape;
};

// One lens rim: the panto outline with its aperture punched out
const LENS_FRAME_SHAPE = (() => {
  const rim = shapeFrom(lensOutline());
  rim.holes.push(shapeFrom(lensAperture()));
  return rim;
})();

const LENS_EXTRUDE = { depth: 0.012, bevelEnabled: false, curveSegments: 8 };

/**
 * The avatar's hair. The shape itself lives in `hairGeometry.ts`; here it
 * is dressed with the scene's colours — a taper fading toward skin over
 * the sides and nape, and a shadowed crease along the part.
 */
function Hair() {
  const geometry = useMemo(() => {
    const surface = buildHairSurface();
    const hairColor = new Color(MATERIALS.hair);
    const skinColor = new Color(MATERIALS.skin);
    const scratch = new Color();
    const colors = new Float32Array(surface.fade.length * 3);

    for (let i = 0; i < surface.fade.length; i++) {
      scratch.copy(hairColor).lerp(skinColor, surface.fade[i]);
      colors[i * 3] = scratch.r * surface.shade[i];
      colors[i * 3 + 1] = scratch.g * surface.shade[i];
      colors[i * 3 + 2] = scratch.b * surface.shade[i];
    }

    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(surface.positions, 3));
    geo.setAttribute('color', new BufferAttribute(colors, 3));
    geo.setIndex(new BufferAttribute(surface.index, 1));
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial vertexColors roughness={0.92} />
    </mesh>
  );
}

type AvatarProps = {
  hovered: boolean;
  active: boolean;
  showLabel: boolean;
  reduceMotion: boolean;
  onHover: (id: SectionId | null) => void;
  onSelect: (id: SectionId) => void;
};

// A gentle loop through the open floor, threading between the furniture
const WALK_PATH: Array<[number, number]> = [
  [1.5, 2.0],
  [-0.6, 2.7],
  [-2.5, 1.7],
  [-2.7, -0.6],
  [-1.5, -1.7],
  [0.5, -1.5],
  [2.5, -0.7],
  [3.0, 1.1],
];

// He was chibi-small beside a standing desk; this brings him up to a
// believable adult height for the room without changing his proportions
const AVATAR_SCALE = 1.42;
// At rest the upper arm is held a little off the torso and the forearm
// angles back toward vertical. Leaving the shoulder straight down instead
// pins the arm to the body and then kicks the hand out at the elbow.
const ARM_REST_SPLAY = 0.18;
const ARM_REST_TUCK = 0.09;
const WAVE_SHOULDER = 1.62;
const WAVE_ELBOW = 1.15;
const WALK_SPEED = 0.62 * AVATAR_SCALE;
const TAU = Math.PI * 2;

const wrapAngle = (angle: number) =>
  ((((angle + Math.PI) % TAU) + TAU) % TAU) - Math.PI;

/**
 * A tiny low-poly me, wandering the room in a long-sleeve shirt, shorts
 * and a watch. Stops, turns to face the camera and waves whenever you
 * hover or open the About section — and keeps facing the camera as you
 * orbit around the room.
 */
export function Avatar({
  hovered,
  active,
  showLabel,
  reduceMotion,
  onHover,
  onSelect,
}: AvatarProps) {
  const rootRef = useRef<Group>(null);
  const scaleRef = useRef<Group>(null);
  const bodyRef = useRef<Group>(null);
  const torsoRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);
  const rightElbowRef = useRef<Group>(null);
  const leftLegRef = useRef<Group>(null);
  const rightLegRef = useRef<Group>(null);

  const curve = useMemo(
    () =>
      new CatmullRomCurve3(
        WALK_PATH.map(([x, z]) => new Vector3(x, 0, z)),
        true,
        'catmullrom',
        0.5,
      ),
    [],
  );
  const curveLength = useMemo(() => curve.getLength(), [curve]);

  const walkParam = useRef(0);
  const position = useMemo(() => curve.getPointAt(0), [curve]);
  const desired = useMemo(() => new Vector3(), []);
  const previous = useMemo(() => new Vector3(), []);
  const yaw = useRef(0);
  const waveAmount = useRef(0);
  const strideAmount = useRef(0);
  const walkPhase = useRef(0);
  const hoverScale = useRef(1);
  const publishedLive = useRef(false);

  useEffect(() => {
    return () => setAvatarLive(false);
  }, []);

  useFrame((state, delta) => {
    const root = rootRef.current;
    const body = bodyRef.current;
    if (!root || !body) return;

    const dt = Math.min(delta, 0.066);
    const t = state.clock.getElapsedTime();
    // Hovering or having the section open both hold him in place
    const greeting = hovered || active;

    // He simply stops where he is when greeting — the camera comes to
    // him rather than the other way round
    if (reduceMotion) {
      desired.copy(AVATAR_REST_SPOT);
    } else {
      if (!greeting) {
        walkParam.current =
          (walkParam.current + (WALK_SPEED * dt) / curveLength) % 1;
      }
      curve.getPointAt(walkParam.current, desired);
    }

    previous.copy(position);
    position.lerp(desired, reduceMotion ? 1 : 1 - Math.exp(-4.5 * dt));
    const moved = position.distanceTo(previous);
    const walking = moved / dt > 0.09;
    // Publish for the camera rig and the About panel
    avatarPosition.copy(position);
    if (!publishedLive.current) {
      publishedLive.current = true;
      setAvatarLive(true);
    }

    // Walk bounce only ever lifts, so his feet never sink into the floor
    // Longer legs cover more ground per stride
    walkPhase.current += (moved * 7.2) / AVATAR_SCALE;
    strideAmount.current = expDamp(
      strideAmount.current,
      walking && !reduceMotion ? 1 : 0,
      8,
      dt,
    );
    const swing = Math.sin(walkPhase.current) * strideAmount.current;
    const bounce =
      Math.abs(Math.sin(walkPhase.current)) *
      0.02 *
      AVATAR_SCALE *
      strideAmount.current;
    root.position.set(position.x, position.y + bounce, position.z);

    const intro = reduceMotion ? 1 : easeOutBack(clamp01((t - 0.55) / 0.5));
    hoverScale.current = expDamp(
      hoverScale.current,
      hovered ? 1.06 : 1,
      14,
      dt,
    );
    scaleRef.current?.scale.setScalar(
      Math.max(0.0001, intro * hoverScale.current * AVATAR_SCALE),
    );

    // Face where he is heading; once stopped to greet, face the camera —
    // wherever it happens to be, so he tracks you as you orbit
    let targetYaw = yaw.current;
    if (walking) {
      targetYaw = Math.atan2(position.x - previous.x, position.z - previous.z);
    } else if (greeting) {
      targetYaw = Math.atan2(
        state.camera.position.x - position.x,
        state.camera.position.z - position.z,
      );
    }
    yaw.current +=
      wrapAngle(targetYaw - yaw.current) *
      (reduceMotion ? 1 : 1 - Math.exp(-9 * dt));
    body.rotation.y = yaw.current;

    // He only waves once he has actually come to a stop
    waveAmount.current = expDamp(
      waveAmount.current,
      greeting && !walking ? 1 : 0,
      9,
      dt,
    );
    const wiggle = reduceMotion
      ? 0
      : Math.sin(t * 7) * 0.42 * waveAmount.current;

    if (leftLegRef.current) leftLegRef.current.rotation.x = swing * 0.55;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing * 0.55;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.45;
    if (rightArmRef.current) {
      const settled = 1 - waveAmount.current;
      rightArmRef.current.rotation.x = swing * 0.45 * settled;
      // Upper arm out to the side, forearm folded up from the elbow —
      // swinging one straight capsule out instead reads as a plank
      rightArmRef.current.rotation.z =
        ARM_REST_SPLAY + waveAmount.current * (WAVE_SHOULDER - ARM_REST_SPLAY);
    }
    if (rightElbowRef.current) {
      rightElbowRef.current.rotation.z =
        -ARM_REST_TUCK +
        waveAmount.current * (WAVE_ELBOW + ARM_REST_TUCK) +
        // The wave itself lives in the forearm, so the hand does the
        // waving rather than the whole arm sweeping
        wiggle;
    }

    const still = 1 - strideAmount.current;
    if (torsoRef.current && !reduceMotion) {
      torsoRef.current.scale.y = 1 + Math.sin(t * 1.6) * 0.015 * still;
    }
    if (headRef.current && !reduceMotion) {
      headRef.current.rotation.z = Math.sin(t * 0.9) * 0.035 * still;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Just above his head. Floating it higher drifts the tag into the
        band the wall labels live in, and he walks underneath them */}
      {showLabel && (
        <SceneHtml
          center
          position={[0, 1.52 * AVATAR_SCALE, 0]}
          zIndexRange={[40, 0]}
        >
          <button
            type="button"
            aria-label="Open About me"
            // Same story as the other in-scene labels: drawn at one size,
            // rendered smaller by the camera's distance scaling. The
            // pseudo-element widens what you can hit without redrawing it.
            className="relative cursor-pointer rounded-full border border-(--color-border-hi) bg-(--color-bg-panel) px-3 pt-[7px] pb-[5px] text-[12px] leading-none font-medium whitespace-nowrap text-(--color-ink-2) shadow-(--shadow-md) transition-colors after:absolute after:-inset-3 after:content-[''] hover:border-(--color-accent) hover:text-(--color-accent-text)"
            onMouseEnter={() => onHover('about')}
            onMouseLeave={() => onHover(null)}
            onClick={(event) => {
              event.stopPropagation();
              onSelect('about');
            }}
          >
            About me
          </button>
        </SceneHtml>
      )}
      <group ref={scaleRef} scale={0.0001}>
        <group
          ref={bodyRef}
          onPointerOver={(event) => {
            event.stopPropagation();
            onHover('about');
            setSceneCursor('hover', true);
          }}
          onPointerOut={() => {
            onHover(null);
            setSceneCursor('hover', false);
          }}
          onClick={(event) => {
            event.stopPropagation();
            setSceneCursor('hover', false);
            onSelect('about');
          }}
        >
          {/* Generous invisible hit target — he is small and moving */}
          <mesh position={[0, 0.72, 0]}>
            <capsuleGeometry args={[0.32, 0.85, 4, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          {/* Legs, pivoting at the hips */}
          {[-1, 1].map((side) => (
            <group
              key={side}
              ref={side === -1 ? leftLegRef : rightLegRef}
              position={[side * 0.085, 0.5, 0]}
            >
              <mesh position={[0, -0.197, 0]} castShadow>
                <capsuleGeometry args={[0.052, 0.29, 4, 10]} />
                <meshStandardMaterial color={MATERIALS.skin} roughness={0.85} />
              </mesh>
              {/* Short leg over the thigh, hem cut straight */}
              <mesh
                position={[0, -0.05, 0]}
                rotation={[0, 0, side * -0.05]}
                scale={[1, 1, 0.92]}
                castShadow
              >
                <cylinderGeometry args={[0.082, 0.09, 0.18, 14, 1, true]} />
                <meshStandardMaterial
                  color={MATERIALS.shorts}
                  roughness={0.9}
                  side={2}
                />
              </mesh>
              <mesh
                position={[0, -0.45, 0.03]}
                scale={[0.95, 0.72, 1.35]}
                castShadow
              >
                <sphereGeometry args={[0.062, 12, 12]} />
                <meshStandardMaterial color={MATERIALS.sock} roughness={0.9} />
              </mesh>
            </group>
          ))}

          {/* Shorts: a tapered waist over the hips, legs on the thighs */}
          <mesh position={[0, 0.57, 0]} scale={[1, 1, 0.84]} castShadow>
            <cylinderGeometry args={[0.15, 0.178, 0.2, 16]} />
            <meshStandardMaterial color={MATERIALS.shorts} roughness={0.9} />
          </mesh>
          {/* Waistband */}
          <mesh position={[0, 0.66, 0]} scale={[1, 1, 0.84]}>
            <cylinderGeometry args={[0.153, 0.153, 0.035, 16]} />
            <meshStandardMaterial color="#4a4a54" roughness={0.9} />
          </mesh>

          {/* Long-sleeve shirt */}
          <group ref={torsoRef}>
            <mesh position={[0, 0.8, 0]} scale={[1.05, 1, 0.75]} castShadow>
              <capsuleGeometry args={[0.15, 0.26, 6, 16]} />
              <meshStandardMaterial color={MATERIALS.hoodie} roughness={0.9} />
            </mesh>
            <mesh position={[0, 1.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.072, 0.016, 8, 18]} />
              <meshStandardMaterial color="#33415a" roughness={0.9} />
            </mesh>
          </group>

          {/* Arms: a ball at each joint so the shoulder and elbow stay
            closed at any angle, and a hinged forearm so the wave bends */}
          <group
            ref={leftArmRef}
            position={[-0.158, 0.95, 0]}
            rotation={[0, 0, -ARM_REST_SPLAY]}
          >
            <mesh castShadow>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshStandardMaterial color={MATERIALS.hoodie} roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.09, 0]} castShadow>
              <capsuleGeometry args={[0.047, 0.16, 4, 10]} />
              <meshStandardMaterial color={MATERIALS.hoodie} roughness={0.9} />
            </mesh>
            <group position={[0, -0.185, 0]} rotation={[0, 0, ARM_REST_TUCK]}>
              <mesh>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial
                  color={MATERIALS.hoodie}
                  roughness={0.9}
                />
              </mesh>
              <mesh position={[0, -0.075, 0]} castShadow>
                <capsuleGeometry args={[0.045, 0.13, 4, 10]} />
                <meshStandardMaterial
                  color={MATERIALS.hoodie}
                  roughness={0.9}
                />
              </mesh>
              {/* Sleeve cuff, then the watch on the wrist */}
              <mesh position={[0, -0.148, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
                <meshStandardMaterial color="#33415a" roughness={0.9} />
              </mesh>
              <mesh position={[0, -0.178, 0]} castShadow>
                <cylinderGeometry args={[0.043, 0.043, 0.032, 12]} />
                <meshStandardMaterial
                  color={MATERIALS.gadget}
                  roughness={0.5}
                />
              </mesh>
              <mesh
                position={[-0.042, -0.178, 0]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <circleGeometry args={[0.022, 12]} />
                <meshStandardMaterial
                  color="#cfd6dd"
                  roughness={0.3}
                  metalness={0.2}
                />
              </mesh>
              <mesh position={[0, -0.222, 0]} castShadow>
                <sphereGeometry args={[0.05, 10, 10]} />
                <meshStandardMaterial color={MATERIALS.skin} roughness={0.85} />
              </mesh>
            </group>
          </group>
          <group
            ref={rightArmRef}
            position={[0.158, 0.95, 0]}
            rotation={[0, 0, ARM_REST_SPLAY]}
          >
            <mesh castShadow>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshStandardMaterial color={MATERIALS.hoodie} roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.09, 0]} castShadow>
              <capsuleGeometry args={[0.047, 0.16, 4, 10]} />
              <meshStandardMaterial color={MATERIALS.hoodie} roughness={0.9} />
            </mesh>
            <group
              ref={rightElbowRef}
              position={[0, -0.185, 0]}
              rotation={[0, 0, -ARM_REST_TUCK]}
            >
              <mesh>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial
                  color={MATERIALS.hoodie}
                  roughness={0.9}
                />
              </mesh>
              <mesh position={[0, -0.075, 0]} castShadow>
                <capsuleGeometry args={[0.045, 0.13, 4, 10]} />
                <meshStandardMaterial
                  color={MATERIALS.hoodie}
                  roughness={0.9}
                />
              </mesh>
              <mesh position={[0, -0.148, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
                <meshStandardMaterial color="#33415a" roughness={0.9} />
              </mesh>
              <mesh position={[0, -0.208, 0]} castShadow>
                <sphereGeometry args={[0.05, 10, 10]} />
                <meshStandardMaterial color={MATERIALS.skin} roughness={0.85} />
              </mesh>
            </group>
          </group>

          {/* Head */}
          <group ref={headRef} position={[0, 1.22, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.17, 18, 18]} />
              <meshStandardMaterial color={MATERIALS.skin} roughness={0.8} />
            </mesh>
            {/* Ears */}
            <mesh position={[-0.165, -0.01, 0]}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <meshStandardMaterial color={MATERIALS.skin} roughness={0.8} />
            </mesh>
            <mesh position={[0.165, -0.01, 0]}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <meshStandardMaterial color={MATERIALS.skin} roughness={0.8} />
            </mesh>
            <Hair />
            {/* Glasses — thin round panto rims, angled outward so they
              wrap the face instead of sinking into it */}
            {[-1, 1].map((side) => (
              <group key={side}>
                <mesh
                  position={[
                    side * LENS_CENTER[0],
                    LENS_CENTER[1],
                    LENS_CENTER[2],
                  ]}
                  rotation={[0, side * LENS_YAW, 0]}
                >
                  <extrudeGeometry args={[LENS_FRAME_SHAPE, LENS_EXTRUDE]} />
                  <meshStandardMaterial
                    color={MATERIALS.gadget}
                    roughness={0.4}
                  />
                </mesh>
                <mesh
                  position={[
                    side * TEMPLE.position[0],
                    TEMPLE.position[1],
                    TEMPLE.position[2],
                  ]}
                  rotation={[0, -side * TEMPLE.yaw, 0]}
                >
                  <boxGeometry args={[0.007, 0.006, TEMPLE.length]} />
                  <meshStandardMaterial
                    color={MATERIALS.gadget}
                    roughness={0.4}
                  />
                </mesh>
                {/* Eye, sitting behind the lens */}
                <mesh position={[side * 0.068, 0.012, 0.152]}>
                  <sphereGeometry args={[0.016, 8, 8]} />
                  <meshStandardMaterial
                    color={MATERIALS.hair}
                    roughness={0.4}
                  />
                </mesh>
              </group>
            ))}
            <mesh position={[0, BRIDGE.y, BRIDGE.z]}>
              <boxGeometry args={[BRIDGE.width, 0.005, 0.008]} />
              <meshStandardMaterial color={MATERIALS.gadget} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.065, 0.15]} rotation={[0.35, 0, Math.PI]}>
              <torusGeometry args={[0.038, 0.007, 6, 12, Math.PI * 0.75]} />
              <meshStandardMaterial color="#8a5c48" roughness={0.7} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
