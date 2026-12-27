import { useMemo, useRef, type Ref } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  MathUtils,
  Shape,
  Vector2,
  Vector3,
} from 'three';

import { LENS_CENTER } from './glassesShape';
import { MATERIALS as ink } from './palette';

// The base wraps the skull. Shallower overlapping sweeps form the
// silhouette, with the last lock curling inward above the glasses.
type Sweep = {
  guide: [number, number, number][];
  width: number;
  depth: number;
  // Wrapped guides use skull-relative directions. The sign selects the lit edge.
  wrap?: number;
  backSweep?: number;
  templeLayer?: boolean;
};
const sweeps: Sweep[] = [
  {
    width: 0.071,
    depth: 0.09,
    backSweep: 0.11,
    guide: [
      [-0.169, 0.01, 0.057],
      [-0.15, 0.104, 0.089],
      [-0.081, 0.149, 0.101],
      [0.01, 0.16, 0.091],
      [0.078, 0.151, 0.067],
      [0.108, 0.119, 0.049],
    ],
  },
  {
    width: 0.037,
    depth: 0.046,
    backSweep: 0.065,
    guide: [
      [0.084, 0.125, 0.072],
      [0.13, 0.123, 0.057],
      [0.163, 0.088, 0.042],
      [0.176, 0.042, 0.036],
      [0.155, -0.018, 0.058],
    ],
  },
  {
    width: 0.019,
    depth: 0.014,
    guide: [
      [0.084, 0.135, 0.084],
      [0.123, 0.128, 0.099],
      [0.159, 0.084, 0.088],
      [0.164, 0.025, 0.081],
    ],
  },
  {
    width: 0.032,
    depth: 0.039,
    guide: [
      [-0.172, 0.095, 0.069],
      [-0.116, 0.166, 0.092],
      [-0.025, 0.204, 0.105],
      [0.055, 0.196, 0.1],
      [0.097, 0.148, 0.064],
    ],
  },
  {
    width: 0.041,
    depth: 0.029,
    guide: [
      [-0.17, 0.037, 0.085],
      [-0.122, 0.106, 0.137],
      [-0.043, 0.149, 0.169],
      [0.04, 0.172, 0.149],
      [0.092, 0.139, 0.092],
    ],
  },
  {
    width: 0.026,
    depth: 0.019,
    guide: [
      [-0.133, 0.065, 0.133],
      [-0.067, 0.086, 0.171],
      [0.009, 0.127, 0.182],
      [0.063, 0.152, 0.147],
      [0.089, 0.139, 0.104],
    ],
  },
  {
    width: 0.021,
    depth: 0.015,
    guide: [
      [-0.012, 0.046, 0.173],
      [-0.051, 0.058, 0.18],
      [-0.037, 0.089, 0.189],
      [0.018, 0.123, 0.192],
      [0.071, 0.148, 0.151],
      [0.087, 0.135, 0.116],
    ],
  },
];

// Direction guides on the skull let the broad ends overlap behind the ears.
// Offset the crown to follow the part in the fringe.
const layers: Sweep[] = [-1, 1].flatMap<Sweep>((side) => [
  {
    wrap: -side,
    templeLayer: true,
    width: 0.036,
    depth: 0.014,
    guide: [
      [side * 0.63, 0.69, 0.59],
      [side * 0.85, 0.53, 0.34],
      [side, 0.5, 0.03],
      [side, 0.28, -0.33],
      [side * 0.87, 0.08, -0.6],
    ],
  },
  {
    wrap: -side,
    width: 0.056,
    depth: 0.023,
    guide: [
      [0.32, 1, 0.45],
      [side * 0.56, 0.93, 0.05],
      [side * 0.91, 0.64, -0.38],
      [side * 0.86, 0.23, -0.68],
      [side * 0.58, -0.19, -0.86],
    ],
  },
  {
    wrap: -side,
    width: 0.038,
    depth: 0.016,
    guide: [
      [side * 0.64, 0.81, 0.46],
      [side, 0.49, 0.13],
      [side, 0.25, -0.32],
      [side * 0.8, 0.12, -0.64],
      [side * 0.71, -0.28, -0.76],
    ],
  },
]);

layers.push(
  {
    wrap: 1,
    width: 0.057,
    depth: 0.018,
    guide: [
      [0.36, 1, 0.36],
      [0.06, 1, -0.28],
      [-0.36, 0.71, -0.68],
      [-0.62, 0.29, -0.86],
      [-0.52, -0.26, -0.92],
    ],
  },
  {
    wrap: -1,
    width: 0.054,
    depth: 0.016,
    guide: [
      [0.29, 1, 0.18],
      [0.43, 0.85, -0.41],
      [0.44, 0.48, -0.9],
      [0.19, 0.08, -1],
      [-0.28, -0.32, -1],
    ],
  },
  {
    wrap: 1,
    width: 0.05,
    depth: 0.024,
    guide: [
      [0.37, 1, 0.24],
      [0.28, 0.94, -0.38],
      [0.08, 0.61, -0.88],
      [-0.29, 0.24, -1],
      [-0.61, -0.12, -0.87],
    ],
  },
);

function sweepGeometry({
  guide,
  width,
  depth,
  wrap,
  backSweep,
  templeLayer,
}: Sweep) {
  const path = new CatmullRomCurve3(
    guide.map(([x, y, z]) => {
      const point = new Vector3(x, y, z);
      return wrap ? point.setLength(templeLayer ? 0.198 : 0.18) : point;
    }),
  );
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const sections = 48,
    sides = 48;
  const temple = new Color();
  const dark = new Color(ink.hair),
    mid = new Color(ink.fringe),
    light = new Color(ink.hairLight);
  for (let i = 0; i <= sections; i++) {
    const t = i / sections;
    const center = path.getPoint(t);
    const tangent = path.getTangent(t);
    const outward = wrap ? center.clone().normalize() : new Vector3(0, 0, 1);
    const across = new Vector3().crossVectors(outward, tangent).normalize();
    const taper = Math.sin(t * Math.PI) ** 0.76;
    const radius = width * taper;
    for (let j = 0; j < sides; j++) {
      const a = (j * Math.PI * 2) / sides;
      const v = center.clone().addScaledVector(across, Math.cos(a) * radius);
      v.addScaledVector(outward, Math.sin(a) * depth * taper);
      // Fold only the hidden half of the fringe back over the temples.
      if (backSweep && Math.sin(a) < 0) {
        const bend = -Math.sin(a) * taper;
        v.z -= backSweep * bend;
        v.y -= backSweep * bend ** 2 * 0.48;
        v.x *= 1 - 0.33 * bend;
      }
      positions.push(v.x, v.y, v.z);
      const band = (wrap ?? 1) * Math.cos(a) + 0.17 * Math.sin(6 * t);
      let tone = band > 0.64 ? light : band > -0.24 ? mid : dark;
      if (backSweep || templeLayer) {
        // Match the diagonal highlights above the ears, fading out at the brow.
        const side = templeLayer
          ? 1 - MathUtils.smoothstep(t, 0.42, 0.83)
          : MathUtils.smoothstep(Math.abs(v.x), 0.12, 0.17);
        const height = v.y - v.z * 0.52;
        const ridge = MathUtils.smoothstep(height, 0.025, 0.077);
        const highlight = MathUtils.smoothstep(height, 0.078, 0.125);
        temple.copy(dark).lerp(mid, ridge).lerp(light, highlight);
        tone = temple.lerp(tone, 1 - side);
      }
      const shade = 0.68 + 0.32 * taper;
      colors.push(tone.r * shade, tone.g * shade, tone.b * shade);
      if (i) {
        const k = i * sides + j,
          n = i * sides + ((j + 1) % sides);
        indices.push(k - sides, n - sides, k, k, n - sides, n);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export function Fringe() {
  const waves = useMemo(() => [...sweeps, ...layers].map(sweepGeometry), []);
  return (
    <>
      {waves.map((g) => (
        <mesh key={g.uuid} geometry={g}>
          <meshBasicMaterial vertexColors toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

export function Face() {
  return (
    <mesh castShadow>
      <sphereGeometry args={[0.17, 48, 36]} />
      <meshStandardMaterial
        color={ink.skin}
        emissive={ink.skin}
        emissiveIntensity={0.4}
        roughness={1}
      />
    </mesh>
  );
}

export function Expression({ reduceMotion }: { reduceMotion: boolean }) {
  const eyes = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!eyes.current) return;
    const phase = clock.elapsedTime % 4.3;
    eyes.current.scale.y = reduceMotion
      ? 1
      : Math.min(1, 0.09 + Math.abs(phase - 3.8) * 12);
  });
  return (
    <>
      <group ref={eyes} position={[0, LENS_CENTER[1], 0]}>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.071, 0, 0.155]}
            scale={[1, 1, 0.5]}
          >
            <capsuleGeometry args={[0.012, 0.036, 8, 20]} />
            <meshBasicMaterial color={ink.ink} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.106, -0.075, 0.111]}
          rotation={[0.56, side * 0.67, 0]}
          scale={[0.025, 0.011, 0.004]}
        >
          <sphereGeometry args={[1, 24, 14]} />
          <meshLambertMaterial
            color={ink.cheek}
            emissive={ink.cheek}
            emissiveIntensity={0.32}
          />
        </mesh>
      ))}
    </>
  );
}

// Profiles run from hem to shoulder. The last value shades the turned edges.
function fabric(rows: [number, number, number][], color: string, folds = 0) {
  const geometry = new LatheGeometry(
    rows.map(([r, y]) => new Vector2(r, y)),
    48,
  );
  const positions = geometry.getAttribute('position');
  const colors = [];
  const base = new Color(color);
  for (let i = 0; i < positions.count; i++) {
    const row = i % rows.length;
    const angle = (Math.floor(i / rows.length) * Math.PI) / 24;
    const wave = Math.sin(angle * 7 + row * 0.12) + 0.45 * Math.sin(angle * 11);
    const ripple = folds * wave * (1 - row / (rows.length - 1));
    const shade = rows[row][2] * (1 + ripple * 3);
    positions.setXYZ(
      i,
      positions.getX(i) * (1 + ripple),
      positions.getY(i),
      positions.getZ(i) * (1 + ripple),
    );
    colors.push(base.r * shade, base.g * shade, base.b * shade);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const tee = fabric(
  [
    [0.154, 0.563, 0.55],
    [0.184, 0.563, 0.88],
    [0.188, 0.569, 1.18],
    [0.187, 0.586, 1.2],
    [0.184, 0.59, 0.72],
    [0.186, 0.596, 1],
    [0.18, 0.66, 1],
    [0.176, 0.79, 1],
    [0.182, 0.912, 1],
    [0.177, 0.953, 1],
    [0.154, 0.986, 1],
    [0.092, 1.018, 1],
    [0.067, 1.025, 0.65],
  ],
  ink.shirt,
  0.026,
);

const sleeve = fabric(
  [
    [0.042, -0.133, 0.5],
    [0.071, -0.133, 1],
    [0.074, -0.13, 1.45],
    [0.074, -0.112, 1.45],
    [0.071, -0.109, 0.7],
    [0.072, -0.104, 1],
    [0.069, -0.028, 1],
    [0.068, 0, 1],
    [0.06, 0.034, 1],
    [0.041, 0.056, 1],
    [0, 0.068, 1],
  ],
  ink.shirt,
  0.018,
);

const chino = fabric(
  [
    [0.05, -0.194, 0.46],
    [0.083, -0.194, 0.75],
    [0.086, -0.19, 1.08],
    [0.086, -0.163, 1.08],
    [0.085, -0.16, 0.65],
    [0.081, -0.159, 0.8],
    [0.081, -0.146, 0.95],
    [0.085, -0.055, 1],
    [0.089, 0.008, 1],
    [0.081, 0.045, 0.95],
    [0.05, 0.07, 0.9],
    [0, 0.075, 0.8],
  ],
  ink.shorts,
  0.016,
);

export function ShortsLeg() {
  return (
    <mesh geometry={chino} scale={[1, 1, 1.14]} castShadow>
      <meshStandardMaterial vertexColors roughness={0.92} />
    </mesh>
  );
}

const pocket = [
  [0.177, 0.783],
  [0.183, 0.788],
  [0.187, 0.86],
  [0.19, 0.863],
  [0.19, 0.875],
].map(([r, y]) => new Vector2(r, y));

export function Shirt() {
  return (
    <>
      <mesh position={[0, 1.04, 0]}>
        <cylinderGeometry args={[0.068, 0.075, 0.155, 24]} />
        <meshStandardMaterial color={ink.skin} />
      </mesh>
      <mesh geometry={tee} scale={[1, 1, 0.78]} castShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.95}
          emissive="#101014"
        />
      </mesh>
      <mesh scale={[1, 1, 0.78]}>
        <latheGeometry args={[pocket, 12, 0.15, 0.5]} />
        <meshStandardMaterial
          color={ink.collar}
          roughness={1}
          emissive="#121216"
        />
      </mesh>
      <mesh
        position={[0, 1.015, 0]}
        rotation={[Math.PI / 2 - 0.13, 0, 0]}
        scale={[1, 0.88, 1]}
      >
        <torusGeometry args={[0.089, 0.014, 10, 32]} />
        <meshStandardMaterial color={ink.collar} />
      </mesh>
    </>
  );
}

export function ShortSleeve() {
  return (
    <>
      <mesh geometry={sleeve} castShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.95}
          emissive="#101014"
        />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <capsuleGeometry args={[0.045, 0.075, 5, 16]} />
        <meshStandardMaterial color={ink.skin} />
      </mesh>
    </>
  );
}

const armProfile = [
  [0, -0.18],
  [0.035, -0.17],
  [0.039, -0.143],
  [0.044, -0.065],
  [0.045, 0],
  [0.037, 0.025],
  [0, 0.044],
].map(([r, y]) => new Vector2(r, y));

export function Forearm({ wrist }: { wrist?: Ref<Group> }) {
  return (
    <>
      <mesh castShadow>
        <latheGeometry args={[armProfile, 24]} />
        <meshStandardMaterial color={ink.skin} roughness={0.9} />
      </mesh>
      <group ref={wrist} position={[0, -0.169, 0]}>
        <mesh
          position={[0, -0.037, 0.004]}
          scale={[0.043, 0.059, 0.05]}
          castShadow
        >
          <sphereGeometry args={[1, 20, 16]} />
          <meshStandardMaterial color={ink.skin} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.026, 0.044]} rotation={[-0.43, 0, 0]}>
          <capsuleGeometry args={[0.02, 0.021, 6, 14]} />
          <meshStandardMaterial color={ink.skin} />
        </mesh>
      </group>
    </>
  );
}

// Keep the indices and hands in one flat ink layer at room scale.
const dialMarks = Array.from({ length: 12 }, (_, hour) => {
  const angle = (hour * Math.PI) / 6;
  const inner = hour % 3 === 0 ? 0.016 : 0.018;
  const mark = new Shape();
  const origin = new Vector2();
  const start = new Vector2(-0.001, inner).rotateAround(origin, angle);
  mark.moveTo(start.x, start.y);
  for (const [x, y] of [
    [0.001, inner],
    [0.001, 0.021],
    [-0.001, 0.021],
  ]) {
    const point = new Vector2(x, y).rotateAround(origin, angle);
    mark.lineTo(point.x, point.y);
  }
  return mark;
});
const hands = new Shape();
hands.moveTo(-0.012, 0.007);
hands.lineTo(0, 0.0016);
hands.lineTo(0.016, 0.009);
hands.lineTo(0, -0.002);
hands.closePath();

export function Wristwatch() {
  return (
    <group position={[0, -0.143, 0]} rotation={[0, 0.78, 0]}>
      <mesh>
        <cylinderGeometry args={[0.046, 0.046, 0.031, 32]} />
        <meshStandardMaterial color="#482b20" roughness={0.55} />
      </mesh>
      <group position={[0, 0, 0.043]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.029, 0.028, 0.013, 40]} />
          <meshStandardMaterial
            color="#c9cfd5"
            metalness={0.65}
            roughness={0.24}
          />
        </mesh>
        <mesh position={[0, 0, 0.0065]}>
          <torusGeometry args={[0.026, 0.0028, 8, 40]} />
          <meshStandardMaterial
            color="#e3e6ea"
            metalness={0.5}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, 0, 0.007]}>
          <circleGeometry args={[0.024, 40]} />
          <meshBasicMaterial color="#fff0d7" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.0075]}>
          <shapeGeometry args={[[...dialMarks, hands]]} />
          <meshBasicMaterial color="#192440" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

const trainer = fabric(
  [
    [0, -0.078, 0.6],
    [0.063, -0.078, 0.7],
    [0.072, -0.072, 0.9],
    [0.073, -0.049, 1],
    [0.072, -0.044, 1],
    [0.07, -0.043, 0.55],
    [0.069, -0.042, 0.025],
    [0.068, -0.019, 0.03],
    [0.062, 0.002, 0.04],
    [0.047, 0.021, 0.04],
    [0, 0.039, 0.04],
  ],
  ink.paper,
);

export function Sock() {
  return (
    <>
      <mesh position={[0, -0.154, 0]}>
        <cylinderGeometry args={[0.053, 0.052, 0.11, 24]} />
        <meshStandardMaterial color={ink.sock} />
      </mesh>
      <mesh position={[0, -0.11, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.019, 24]} />
        <meshStandardMaterial color={ink.paper} />
      </mesh>
    </>
  );
}

export function Sneaker() {
  return (
    <>
      <mesh
        geometry={trainer}
        position={[0, 0, 0.031]}
        scale={[1, 1, 1.66]}
        castShadow
      >
        <meshStandardMaterial vertexColors roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.013, 0]} scale={[1, 1, 1.13]}>
        <cylinderGeometry args={[0.059, 0.066, 0.055, 24]} />
        <meshStandardMaterial color={ink.collar} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[0, 0.035 - i * 0.006, 0.065 + i * 0.015]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <capsuleGeometry args={[0.005, 0.053 - i * 0.004, 3, 8]} />
          <meshStandardMaterial color={ink.sock} />
        </mesh>
      ))}
    </>
  );
}
