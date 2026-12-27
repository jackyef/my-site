import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';

import { Sneaker } from './AvatarDetails';
import { MATERIALS } from './palette';

export const STRIDE = 0.74;
const BONE_LENGTH = 0.215;

export type Gait = {
  phase: number;
  weight: number;
  dip: number;
  tuck: number;
  run: number;
  stride: number;
};

// The foot travels back at ground speed for half a stride, then lifts
// and swings forward. Solve the two equal-length leg bones for that
// ankle position and counter-rotate the shoe to keep the sole level.
export function WalkingLeg({ side, gait }: { side: number; gait: Gait }) {
  const hip = useRef<Group>(null);
  const knee = useRef<Group>(null);
  const ankle = useRef<Group>(null);
  useFrame(() => {
    if (!hip.current || !knee.current || !ankle.current) return;
    const cycle = (gait.phase + (side < 0 ? 0.5 : 0)) % 1;
    // A run has a shorter ground contact and a flight phase between steps.
    const stance = 0.5 - 0.16 * gait.run;
    const swing = Math.max(0, (cycle - stance) / (1 - stance));
    const lift = Math.sin(swing * Math.PI) * gait.weight;
    const travel =
      cycle < stance ? 1 - (2 * cycle) / stance : -Math.cos(swing * Math.PI);
    const z =
      0.5 * gait.stride * stance * gait.weight * travel +
      side * 0.123 * gait.tuck;
    // Fold the trailing leg early, then reach forward for contact.
    const heelKick = gait.run * lift * (1 - swing);
    const drop =
      0.422 -
      gait.dip -
      0.078 * lift -
      0.17 * heelKick -
      gait.tuck * (side > 0 ? 0.148 : 0.065);
    const bend = Math.acos(
      Math.min(1, Math.hypot(z, drop) / (BONE_LENGTH * 2)),
    );
    const lean = Math.atan2(z, drop);
    hip.current.rotation.x = -lean - bend;
    knee.current.rotation.x = 2 * bend;
    ankle.current.rotation.x =
      lean -
      bend +
      0.25 * lift +
      0.75 * heelKick +
      (side > 0 ? 0.08 : 0.56) * gait.tuck;
  });

  return (
    <group ref={hip} position={[side * 0.085, 0.5, 0]}>
      <mesh position={[0, -0.088, 0]} scale={[1, 1, 0.92]} castShadow>
        <cylinderGeometry args={[0.087, 0.082, 0.243, 24]} />
        <meshStandardMaterial color={MATERIALS.shorts} roughness={0.9} />
      </mesh>
      <group ref={knee} position={[0, -BONE_LENGTH, 0]}>
        <mesh position={[0, -0.103, 0]} castShadow>
          <capsuleGeometry args={[0.05, 0.213, 5, 18]} />
          <meshStandardMaterial color={MATERIALS.skin} roughness={0.85} />
        </mesh>
        <group ref={ankle} position={[0, -BONE_LENGTH, 0]}>
          <Sneaker />
        </group>
      </group>
    </group>
  );
}
