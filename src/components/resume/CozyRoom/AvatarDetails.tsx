import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  DoubleSide,
  Color,
  Float32BufferAttribute,
  Group,
  CubicBezierCurve3,
  QuadraticBezierCurve3,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';

import { LENS_CENTER } from './glassesShape';
import { MATERIALS as ink } from './palette';

type Point = [number, number, number];

// Cubic paths run from the part through the sweep to each pointed tip.
// Keep the locks in one mesh so extra wisps don't cost extra draw calls.
type Lock = [Point, Point, Point, Point, number, string];
const locks: Lock[] = [
  // Lift at the crown. Stagger the ends so the outline breaks above the ear.
  [
    [0.094, 0.128, 0.05],
    [0.036, 0.224, 0.013],
    [-0.165, 0.151, 0.034],
    [-0.172, 0.066, 0.022],
    0.048,
    ink.hair,
  ],
  [
    [0.085, 0.142, 0.065],
    [0.022, 0.226, 0.084],
    [-0.162, 0.153, 0.082],
    [-0.178, 0.036, 0.068],
    0.043,
    ink.fringe,
  ],
  [
    [0.077, 0.143, 0.089],
    [-0.032, 0.201, 0.126],
    [-0.182, 0.114, 0.113],
    [-0.169, 0.012, 0.079],
    0.034,
    ink.hair,
  ],
  [
    [0.091, 0.137, 0.065],
    [0.048, 0.225, 0.081],
    [-0.056, 0.188, 0.103],
    [-0.12, 0.157, 0.094],
    0.013,
    ink.fringe,
  ],
  [
    [0.082, 0.14, 0.06],
    [0.097, 0.202, 0.082],
    [-0.02, 0.217, 0.083],
    [-0.047, 0.191, 0.068],
    0.008,
    ink.hair,
  ],
  // The fringe rolls out from the scalp, then curls back toward the bridge.
  [
    [0.083, 0.136, 0.084],
    [0.026, 0.207, 0.165],
    [-0.145, 0.091, 0.171],
    [-0.165, 0.026, 0.107],
    0.033,
    ink.fringe,
  ],
  [
    [0.087, 0.139, 0.086],
    [0.037, 0.176, 0.174],
    [-0.1, 0.086, 0.182],
    [-0.142, 0.057, 0.133],
    0.029,
    ink.hair,
  ],
  [
    [0.082, 0.134, 0.091],
    [0.066, 0.188, 0.189],
    [-0.126, 0.083, 0.195],
    [-0.071, 0.065, 0.172],
    0.026,
    ink.fringe,
  ],
  [
    [0.081, 0.132, 0.106],
    [0.022, 0.163, 0.192],
    [-0.093, 0.024, 0.198],
    [-0.005, 0.045, 0.181],
    0.022,
    ink.hair,
  ],
  [
    [0.078, 0.13, 0.106],
    [0.045, 0.16, 0.186],
    [-0.085, 0.054, 0.203],
    [-0.019, 0.048, 0.194],
    0.007,
    ink.fringe,
  ],
  // Shorter layers sweep the opposite way over the right temple.
  [
    [0.064, 0.132, 0.052],
    [0.14, 0.166, 0.056],
    [0.181, 0.076, 0.056],
    [0.172, 0.012, 0.046],
    0.034,
    ink.hair,
  ],
  [
    [0.078, 0.135, 0.08],
    [0.133, 0.155, 0.115],
    [0.173, 0.08, 0.098],
    [0.155, 0.022, 0.08],
    0.022,
    ink.fringe,
  ],
  [
    [0.081, 0.129, 0.077],
    [0.136, 0.161, 0.099],
    [0.186, 0.074, 0.06],
    [0.179, 0.045, 0.049],
    0.012,
    ink.hair,
  ],
  [
    [0.085, 0.13, 0.058],
    [0.128, 0.176, 0.07],
    [0.164, 0.135, 0.063],
    [0.178, 0.112, 0.044],
    0.009,
    ink.fringe,
  ],
];

// Each guide carries a fan of thin hair ribbons. Keep the lighting normal
// close to the scalp normal so adjacent ribbons read as a single soft sweep.
function fringeGeometry() {
  const points: number[] = [],
    colors: number[] = [],
    normals: number[] = [],
    triangles: number[] = [];
  const segments = 24;
  const p = new Vector3(),
    along = new Vector3(),
    across = new Vector3(),
    outward = new Vector3(),
    v = new Vector3();
  // Stable variation across remounts and theme switches.
  let seed = 42;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (const [start, control, curl, end, width, color] of locks) {
    const tint = new Color(color);
    const path = new CubicBezierCurve3(
      new Vector3(...start),
      new Vector3(...control),
      new Vector3(...curl),
      new Vector3(...end),
    );
    const count = Math.ceil(width * 350) + 4;
    // A matte ribbon beneath the strands keeps the scalp from showing
    // through at glancing angles and at low pixel densities.
    for (let strand = 0; strand <= count; strand++) {
      const backing = strand === count;
      const base = points.length / 3;
      const lane = backing ? 0 : (2 * (strand + random())) / count - 1;
      const wisp = strand % 6 === 0;
      const halfWidth = backing
        ? width * 0.95
        : (width * (wisp ? 0.65 : 2.55)) / count;
      const bend = backing ? 0 : (random() - 0.5) * 0.024;
      const length = backing ? 0.96 : 0.85 + random() * 0.18;
      const lift = backing ? -width * 0.4 : (wisp ? 0.008 : 0.003) * random();
      const wave = random() * Math.PI * 2;
      const tone = backing ? 0.75 : 1.05 + 1.25 * random();
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const u = Math.min(1, t * length);
        path.getPoint(u, p);
        path.getTangent(u, along);
        across.crossVectors(along, p).normalize();
        outward.crossVectors(across, along);
        const arc = Math.sin(Math.PI * t);
        const spread = width * (0.2 + 0.83 * arc ** 0.68);
        const offset =
          lane * spread + bend * t * t + 0.003 * Math.sin(5 * t + wave) * arc;
        const depth =
          arc * (width * 0.36 * (1 - lane * lane) + lift) +
          0.002 * Math.sin(wave + 3 * t);
        const taper = (1 - t ** 5) * (0.4 + 0.6 * arc);
        const shade =
          tone * (0.68 + 0.62 * arc + 0.14 * Math.sin(6 * t + wave));
        for (const side of [-1, 1]) {
          v.copy(p)
            .addScaledVector(across, offset + side * halfWidth * taper)
            .addScaledVector(outward, depth);
          if (t * length > 1) v.addScaledVector(along, (t * length - 1) * 0.21);
          points.push(v.x, v.y, v.z);
          v.normalize()
            .addScaledVector(across, 0.16 * lane + 0.09 * side)
            .normalize();
          normals.push(v.x, v.y, v.z);
          colors.push(tint.r * shade, tint.g * shade, tint.b * shade);
        }
        if (i) {
          const k = base + 2 * i;
          triangles.push(k - 2, k - 1, k, k, k - 1, k + 1);
        }
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(points, 3));
  g.setAttribute('color', new Float32BufferAttribute(colors, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  g.setIndex(triangles);
  return g;
}

// Keep the crown matched to the hair shell, taper below the cheekbones
// and bring the chin forward instead of rolling it under a sphere.
export function Face() {
  const geometry = useMemo(() => {
    const head = new SphereGeometry(0.17, 112, 88);
    const vertices = head.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const y = vertices.getY(i);
      const jaw = Math.max(0, -y / 0.17);
      const x = vertices.getX(i);
      const z = vertices.getZ(i);
      // Model the bridge and tip in the cheek surface for a continuous profile.
      const bridge = Math.exp(-((x / 0.016) ** 2) - ((y + 0.028) / 0.04) ** 2);
      const tip = Math.exp(-((x / 0.028) ** 2) - ((y + 0.055) / 0.015) ** 2);
      const nose = z > 0 ? 0.014 * bridge + 0.023 * tip : 0;
      vertices.setXYZ(
        i,
        x * (1 - 0.095 * jaw + 0.075 * jaw ** 4),
        y * (1 - 0.035 * jaw),
        z + 0.054 * jaw * jaw + nose,
      );
    }
    head.computeVertexNormals();
    return head;
  }, []);
  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial
        color={ink.skin}
        emissive={ink.skin}
        emissiveIntensity={0.105}
        roughness={0.8}
      />
    </mesh>
  );
}

const smile = new QuadraticBezierCurve3(
  new Vector3(-0.048, -0.094, 0.15),
  new Vector3(0, -0.101, 0.163),
  new Vector3(0.048, -0.094, 0.15),
);

export function Fringe() {
  const geometry = useMemo(fringeGeometry, []);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial vertexColors side={DoubleSide} roughness={0.8} />
    </mesh>
  );
}

// Draw one eye from the nose toward the temple, then mirror it.
// The upper lid cuts across the iris. A muted lower band gives it
// depth without a glossy reflection on top of the glasses.
const white = new Shape();
white.moveTo(-36, 4);
white.bezierCurveTo(-24, 24, 23, 24, 36, 4);
white.bezierCurveTo(33, -11, 18, -16, 0, -16);
white.bezierCurveTo(-18, -16, -32, -11, -36, 4);
white.closePath();

const iris = new Shape();
iris.moveTo(-18, 15);
iris.quadraticCurveTo(-22, -15, -1, -16);
iris.quadraticCurveTo(18, -16, 17, 15);
iris.closePath();

const pupil = new Shape();
pupil.absellipse(-1, 5, 8, 13, 0, 2 * Math.PI, false, 0);

const lowerBand = new Shape();
lowerBand.moveTo(-16, -5);
lowerBand.quadraticCurveTo(-4, -21, 11, -6);
lowerBand.quadraticCurveTo(-2, -12, -16, -5);

const lid = new Shape();
// Keep both corners level, with the weight of the line over the iris.
lid.moveTo(-38, 3);
lid.bezierCurveTo(-28, 29, 28, 29, 38, 3);
lid.quadraticCurveTo(38, 0, 35, 2);
lid.bezierCurveTo(21, 21, -21, 21, -35, 2);
lid.quadraticCurveTo(-38, 0, -38, 3);

export function Expression({ reduceMotion }: { reduceMotion: boolean }) {
  const eyes = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!eyes.current) return;
    const phase = clock.elapsedTime % 4.3;
    eyes.current.scale.y = reduceMotion
      ? 1
      : Math.min(1, 0.08 + Math.abs(phase - 3.8) * 12);
  });
  return (
    <>
      <group ref={eyes} position={[0, LENS_CENTER[1], 0]}>
        {[-1, 1].map((side) => (
          <group
            key={side}
            position={[side * (LENS_CENTER[0] - 0.005), 0, 0.155]}
            rotation={[0, side * 0.46, 0]}
          >
            <group scale={[side * 0.001, 0.001, 0.001]}>
              <mesh>
                <shapeGeometry args={[white]} />
                <meshLambertMaterial color={ink.sock} />
              </mesh>
              <mesh position-z={1}>
                <shapeGeometry args={[iris]} />
                <meshBasicMaterial color={ink.iris} />
              </mesh>
              <mesh position-z={2}>
                <shapeGeometry args={[lowerBand]} />
                <meshBasicMaterial color={ink.irisAccent} />
              </mesh>
              <mesh position-z={2}>
                <shapeGeometry args={[pupil]} />
                <meshBasicMaterial color={ink.hair} />
              </mesh>
              <mesh position-z={3}>
                <shapeGeometry args={[lid]} />
                <meshBasicMaterial color={ink.hair} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.075, 0.05, 0.145]}
          rotation={[0, side * 0.42, Math.PI / 2]}
        >
          <capsuleGeometry args={[0.0044, 0.053, 4, 12]} />
          <meshStandardMaterial color={ink.hair} />
        </mesh>
      ))}
      <mesh>
        <tubeGeometry args={[smile, 28, 0.0032, 10, false]} />
        <meshStandardMaterial color={ink.lips} />
      </mesh>
    </>
  );
}

// Radius at each height, from the gathered waistband to the neckline.
const pullover = [
  [0.15, 0.595],
  [0.17, 0.62],
  [0.187, 0.644],
  [0.189, 0.67],
  [0.177, 0.82],
  [0.182, 0.935],
  [0.161, 0.982],
  [0.092, 1.022],
  [0.069, 1.03],
].map(([r, y]) => new Vector2(r, y));

export function Hoodie() {
  return (
    <>
      <mesh position={[0, 1.04, 0]}>
        <cylinderGeometry args={[0.068, 0.075, 0.155, 24]} />
        <meshStandardMaterial color={ink.skin} />
      </mesh>
      <mesh scale={[1, 1, 0.78]} castShadow>
        <latheGeometry args={[pullover, 40]} />
        <meshStandardMaterial color={ink.hoodie} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.602, 0]} scale={[1, 1, 0.79]}>
        <cylinderGeometry args={[0.173, 0.166, 0.046, 36]} />
        <meshStandardMaterial color={ink.ribbing} />
      </mesh>
      <mesh
        position={[0, 0.96, -0.128]}
        scale={[0.156, 0.134, 0.078]}
        castShadow
      >
        <sphereGeometry args={[1, 28, 20]} />
        <meshStandardMaterial color={ink.hoodie} roughness={0.95} />
      </mesh>
      <mesh
        position={[0, 1.005, -0.028]}
        rotation={[1.28, 0, 0]}
        scale={[1, 0.88, 1]}
      >
        <torusGeometry args={[0.121, 0.041, 16, 36]} />
        <meshStandardMaterial color={ink.hoodie} />
      </mesh>
      <mesh position={[0, 0.724, 0.127]} scale={[1, 1, 0.22]}>
        <cylinderGeometry args={[0.074, 0.127, 0.137, 32]} />
        <meshStandardMaterial color={ink.ribbing} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.044, 0.916, 0.142]}
          rotation={[-0.19, 0, side * 0.055]}
        >
          <capsuleGeometry args={[0.0045, 0.142 + side * 0.012, 4, 10]} />
          <meshStandardMaterial color={ink.sock} />
        </mesh>
      ))}
    </>
  );
}

export function Sneaker() {
  return (
    <>
      <mesh position={[0, 0.052, 0]}>
        <cylinderGeometry args={[0.052, 0.05, 0.107, 20]} />
        <meshStandardMaterial color={ink.sock} />
      </mesh>
      <mesh
        position={[0, -0.002, 0.031]}
        scale={[0.069, 0.061, 0.119]}
        castShadow
      >
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color={ink.sock} />
      </mesh>
      <mesh position={[0, -0.052, 0.031]} scale={[0.071, 0.026, 0.12]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color={ink.paper} />
      </mesh>
    </>
  );
}
