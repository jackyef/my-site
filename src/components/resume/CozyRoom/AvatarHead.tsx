import { useMemo } from 'react';
import { BufferAttribute, BufferGeometry, Color, Shape } from 'three';

import { Expression, Face, Fringe } from './AvatarDetails';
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

const LENS_EXTRUDE = { depth: 0.003, bevelEnabled: false, curveSegments: 8 };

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
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.8} />
    </mesh>
  );
}

export function AvatarHead({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <>
      {' '}
      <Face />
      {/* Ears */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          receiveShadow
          position={[side * 0.16, -0.035, 0]}
          scale={[0.82, 1.53, 0.7]}
        >
          <sphereGeometry args={[0.028, 14, 12]} />
          <meshStandardMaterial color={MATERIALS.skin} roughness={0.9} />
        </mesh>
      ))}
      <Hair />
      <Fringe />
      <Expression reduceMotion={reduceMotion} />
      {/* Glasses — thin round panto rims, angled outward so they
              wrap the face instead of sinking into it */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[side * LENS_CENTER[0], LENS_CENTER[1], LENS_CENTER[2]]}
            rotation={[0, side * LENS_YAW, 0]}
          >
            <extrudeGeometry args={[LENS_FRAME_SHAPE, LENS_EXTRUDE]} />
            <meshStandardMaterial color={MATERIALS.ink} roughness={0.92} />
          </mesh>
          <mesh
            position={[
              side * TEMPLE.position[0],
              TEMPLE.position[1],
              TEMPLE.position[2],
            ]}
            rotation={[0, -side * TEMPLE.yaw, 0]}
          >
            <boxGeometry args={[0.004, 0.005, TEMPLE.length]} />
            <meshStandardMaterial color={MATERIALS.ink} roughness={0.92} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, BRIDGE.y, BRIDGE.z]}>
        <boxGeometry args={[BRIDGE.width, 0.0035, 0.003]} />
        <meshStandardMaterial color={MATERIALS.ink} roughness={0.92} />
      </mesh>
    </>
  );
}
