import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import {
  BufferGeometry,
  Group,
  LineBasicMaterial,
  Mesh,
  MeshStandardMaterial,
  Vector3,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { useGrain } from './Surfaces';

export function useWorkshop() {
  const { scene } = useLoader(GLTFLoader, '/resume/workshop.glb');
  return useMemo(
    () =>
      scene.children.filter(
        (child): child is Mesh<BufferGeometry, MeshStandardMaterial> =>
          child instanceof Mesh &&
          child.material instanceof MeshStandardMaterial,
      ),
    [scene],
  );
}

export function Furniture({
  meshes,
  library = false,
}: {
  meshes: ReturnType<typeof useWorkshop>;
  library?: boolean;
}) {
  const maps = useGrain();
  return (
    <>
      {meshes
        .filter((mesh) => mesh.name.startsWith('Library') === library)
        .map(({ name, geometry, material }) => (
          <mesh
            key={name}
            geometry={geometry}
            material={material}
            castShadow
            receiveShadow
          >
            {['ash', 'oak', 'honey', 'walnut'].includes(material.name) && (
              <meshPhysicalMaterial
                {...maps}
                normalScale={[0.32, 0.32]}
                clearcoatRoughness={0.32}
                roughness={name.startsWith('Foundation') ? 0.68 : 0.54}
                clearcoat={name.startsWith('Foundation') ? 0.23 : 0.4}
                color={material.color}
              />
            )}
          </mesh>
        ))}
    </>
  );
}

// Trace the perimeter, furniture footprints and rug in world space. They
// remain registered to the floor even during a pan or a camera flight.
function plan() {
  const points: Vector3[] = [];
  function trace(path: number[][]) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1];
      const [u, v] = path[i];
      const count = Math.ceil(Math.hypot(x - u, z - v) * 16);
      for (let j = 0; j < count; j++) {
        for (const t of [j / count, (j + 1) / count]) {
          points.push(new Vector3(x + (u - x) * t, 0, z + (v - z) * t));
        }
      }
    }
  }
  trace([
    [-4.24, 4.24],
    [-4.24, -4.24],
    [4.24, -4.24],
    [4.24, 4.24],
    [-4.24, 4.24],
  ]);
  trace([
    [-4.04, 4.24],
    [-4.04, -4.04],
    [4.24, -4.04],
  ]);
  trace([
    [-0.9, -4],
    [2.45, -4],
    [2.45, -3],
    [0.1, -3],
    [0.1, -1.8],
    [-0.9, -1.8],
    [-0.9, -4],
  ]);
  trace([
    [-4, 0.25],
    [-3.45, 0.25],
    [-3.45, 2.79],
    [-4, 2.79],
  ]);
  for (const r of [2.36, 2.21]) {
    trace(
      Array.from({ length: 97 }, (_, i) => [
        r * Math.cos((i * Math.PI) / 48),
        0.64 + r * Math.sin((i * Math.PI) / 48),
      ]),
    );
  }
  for (const x of [-4.24, 4.24]) {
    for (const z of [-4.24, 4.24]) {
      trace([
        [x - 0.32, z],
        [x + 0.32, z],
      ]);
      trace([
        [x, z - 0.32],
        [x, z + 0.32],
      ]);
    }
  }
  return new BufferGeometry().setFromPoints(points);
}

// Extension lines and scale ticks continue the page grid around the model.
function margins() {
  const points: Vector3[] = [];
  for (const flip of [false, true]) {
    function mark(x: number, z: number) {
      points.push(new Vector3(flip ? z : x, -0.32, flip ? x : z));
    }
    mark(-4.57, 4.72);
    mark(4.57, 4.72);
    for (let i = -16; i <= 16; i++) {
      const x = i * 0.265;
      const end = Math.abs(i) === 16;
      mark(x, end ? 4.36 : 4.72);
      mark(x, i % 4 === 0 ? 4.87 : 4.78);
      if (end) {
        mark(x - 0.09, 4.63);
        mark(x + 0.09, 4.81);
      }
    }
  }
  return new BufferGeometry().setFromPoints(points);
}

export function PaperReveal({
  instant,
  onRaised,
  children,
}: {
  instant: boolean;
  onRaised: () => void;
  children: ReactNode;
}) {
  const ink = useRef<LineBasicMaterial>(null);
  const solid = useRef<Group>(null);
  const drawing = useMemo(plan, []);
  const ticks = useMemo(margins, []);
  const elapsed = useRef(0);
  const raised = useRef(false);
  useFrame((_, delta) => {
    if (!solid.current || !ink.current) return;
    if (raised.current) return;
    elapsed.current = instant ? 2 : elapsed.current + Math.min(delta, 0.15);
    const t = elapsed.current;
    if (t >= 1.49) {
      raised.current = true;
      onRaised();
    }
    const count = drawing.attributes.position.count;
    drawing.setDrawRange(
      0,
      2 * Math.floor((count * Math.min(1, t / 0.82)) / 2),
    );
    ink.current.opacity = Math.max(0, Math.min(1, (1.28 - t) * 3));
    ink.current.visible = t < 1.28;
    const lift = Math.min(1, Math.max(0, (t - 0.84) / 0.65));
    solid.current.visible = lift > 0;
    solid.current.scale.y = 1 + (lift - 1) ** 2 * (2.55 * (lift - 1) + 1.55);
  });
  return (
    <>
      <lineSegments geometry={ticks}>
        <lineBasicMaterial
          color="#397d79"
          transparent
          opacity={0.64}
          depthWrite={false}
          toneMapped={false}
        />
      </lineSegments>
      <lineSegments geometry={drawing} renderOrder={10}>
        <lineBasicMaterial
          ref={ink}
          color="#397d79"
          transparent
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </lineSegments>
      <group ref={solid} visible={instant || raised.current}>
        {children}
      </group>
    </>
  );
}
