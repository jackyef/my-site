import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, useTexture } from '@react-three/drei';
import {
  Color,
  Group,
  MathUtils,
  MeshBasicMaterial,
  DirectionalLight,
  SRGBColorSpace,
} from 'three';

import { AvatarHead } from './CozyRoom/objects';

type Props = { stop: number; still: boolean };
type Vec = [number, number, number];
function Block({
  at,
  size,
  color,
  r = 0.035,
}: {
  at: Vec;
  size: Vec;
  color: string;
  r?: number;
}) {
  return (
    <RoundedBox
      position={at}
      args={size}
      radius={Math.min(r, ...size.map((v) => v * 0.48))}
      smoothness={3}
    >
      <meshStandardMaterial color={color} />
    </RoundedBox>
  );
}
const ink = '#202439';
const brass = '#eaa45f';
const coats = [
  '#eaa446',
  '#42557b',
  '#be6041',
  '#289289',
  '#258175',
  '#23716d',
  '#264865',
  '#df8653',
  '#485592',
  '#374061',
  '#ab443e',
];
function Passenger({ stop, still }: Props) {
  const head = useRef<Group>(null);
  const body = useRef<Group>(null);
  useFrame(({ clock }, dt) => {
    const t = still ? 0 : clock.elapsedTime;
    head.current!.rotation.y = MathUtils.damp(
      head.current!.rotation.y,
      Math.sin(t * 0.65) * 0.15 + (stop % 2 ? 0.32 : -0.15),
      4,
      still ? 10 : dt,
    );
    head.current!.rotation.x = 0.1 + 0.055 * Math.sin(t * 1.3);
    body.current!.position.y = 0.009 * Math.sin(t * 2);
  });
  const coat = coats[stop] ?? ink;
  return (
    <group rotation-y={-0.24}>
      <group ref={body}>
        <group ref={head} position={[0, 0.39, 0]} scale={[2.48, 2.4, 2.52]}>
          <AvatarHead reduceMotion={still} />
        </group>
        <Block
          at={[0, -0.28, 0]}
          size={[0.55, 0.68, 0.39]}
          color={coat}
          r={0.16}
        />
        <Block at={[0, -0.26, 0.196]} size={[0.026, 0.61, 0.016]} color={ink} />
        <Block
          at={[0, 0.018, 0]}
          size={[0.61, 0.19, 0.48]}
          color={stop < 3 ? '#b94736' : coat}
          r={0.09}
        />
        {stop < 3 && (
          <Block
            at={[-0.16, -0.19, 0.21]}
            size={[0.13, 0.4, 0.06]}
            color="#b94736"
          />
        )}
        {[-1, 1].map((s) => (
          <group key={s}>
            <group position={[s * 0.32, -0.25, 0.08]} rotation-x={-0.46}>
              <Block
                at={[0, 0, 0]}
                size={[0.2, 0.51, 0.23]}
                r={0.095}
                color={coat}
              />
              <Block
                at={[0, -0.19, 0.13]}
                size={[0.19, 0.2, 0.36]}
                color={coat}
                r={0.08}
              />
              <Block
                at={[0, -0.19, 0.34]}
                size={[0.15, 0.14, 0.16]}
                color="#ffbf96"
                r={0.065}
              />
            </group>
            <Block
              at={[s * 0.16, -0.58, 0.19]}
              size={[0.305, 0.28, 0.75]}
              color={ink}
              r={0.12}
            />
            <Block
              at={[s * 0.16, -0.79, 0.48]}
              size={[0.27, 0.57, 0.27]}
              color={ink}
              r={0.1}
            />
            <Block
              at={[s * 0.16, -1.08, 0.53]}
              size={[0.28, 0.19, 0.43]}
              color="#faf0dc"
              r={0.08}
            />
            <Block
              at={[s * 0.16, -1.18, 0.53]}
              size={[0.29, 0.055, 0.45]}
              color={coat}
            />
          </group>
        ))}
        {stop < 3 || stop === 7 ? (
          <group position={[0, -0.37, 0.52]} rotation-x={-0.52}>
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.155, 0, 0]} rotation-y={s * 0.22}>
                <Block
                  at={[0, 0, 0]}
                  size={[0.32, 0.4, 0.055]}
                  color="#fff0cb"
                />
                <Block
                  at={[0, 0, 0.034]}
                  size={[0.335, 0.415, 0.018]}
                  color="#81373b"
                />
                <Block
                  at={[0, 0.09, 0.045]}
                  size={[0.22, 0.055, 0.006]}
                  color={brass}
                />
              </group>
            ))}
          </group>
        ) : (
          <group position={[0, -0.45, 0.42]}>
            <Block at={[0, 0, 0]} size={[0.74, 0.028, 0.42]} color="#bcc5d4" />
            <group position={[0, 0.215, 0.24]} rotation-x={0.19}>
              <Block
                at={[0, 0, 0]}
                size={[0.74, 0.46, 0.036]}
                color="#8793b1"
              />
              <Block
                at={[0, 0, 0.02]}
                size={[0.09, 0.09, 0.01]}
                color="#fff9d9"
              />
            </group>
          </group>
        )}
      </group>
    </group>
  );
}
function Vista({ row, stop, still }: { row: number } & Props) {
  const texture = useTexture('/resume/windows.png');
  texture.colorSpace = SRGBColorSpace;
  const mat = useRef<MeshBasicMaterial>(null);
  const plane = useRef<Group>(null);
  const phase = stop < 3 ? 0 : stop < 7 ? 1 : stop === 7 ? 0 : 2;
  useFrame(({ clock }, dt) => {
    const speed = still ? 10 : dt;
    mat.current!.opacity = MathUtils.damp(
      mat.current!.opacity,
      row <= phase ? 1 : 0,
      3,
      speed,
    );
    plane.current!.position.x = MathUtils.damp(
      plane.current!.position.x,
      ((stop % 4) - 1.5) * 1.25 +
        (still ? 0 : Math.sin(clock.elapsedTime * 0.13) * 1.4),
      2,
      speed,
    );
  });
  return (
    <group ref={plane}>
      <mesh
        position={[0, 0.3 + (row - 1) * 3.2, -2 + row * 0.01]}
        renderOrder={row}
      >
        <planeGeometry args={[14.4, 9.6]} />
        <meshBasicMaterial
          ref={mat}
          transparent
          opacity={row === 0 ? 1 : 0}
          depthWrite={false}
          map={texture}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
function Carriage({ stop, still }: Props) {
  const { size, camera } = useThree();
  const light = useRef<DirectionalLight>(null);
  const cabin = useRef<Group>(null);
  const portrait = window.matchMedia(
    '(max-aspect-ratio: 1.12), (max-width: 700px)',
  ).matches;
  const tint = new Color(
    stop < 3 || stop === 7 ? '#ffefd2' : stop < 7 ? '#ffad81' : '#b6bbff',
  );
  useFrame(({ pointer, clock }, dt) => {
    camera.zoom = Math.max(size.height / 3.25, size.width / 6.8);
    camera.position.x = still ? 0 : pointer.x * 0.08;
    camera.position.y = still ? 0 : pointer.y * 0.045;
    camera.updateProjectionMatrix();
    light.current!.color.lerp(tint, still ? 1 : 1 - Math.exp(-dt * 3));
    cabin.current!.position.y = still
      ? 0
      : Math.sin(clock.elapsedTime * 3) * 0.009;
  });
  return (
    <>
      <hemisphereLight args={['#fff6ed', '#e0bad0', 1.65]} />
      <directionalLight ref={light} position={[-3, 4, 2]} intensity={2.35} />
      <directionalLight position={[3, 2, -3]} intensity={3} color="#ffce88" />
      {[0, 1, 2].map((row) => (
        <Vista key={row} row={row} stop={stop} still={still} />
      ))}
      <group ref={cabin}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Block
              at={[0, 0.33 + s * 1.37, -0.95]}
              size={[8, 0.54, 0.23]}
              color="#5b3540"
            />
            <Block
              at={[0, 0.33 + s * 1.14, -0.78]}
              size={[8, 0.095, 0.16]}
              color={brass}
            />
            <Block
              at={[0, 0.33 + s * 1.08, -0.92]}
              size={[8, 0.055, 0.11]}
              color={ink}
            />
          </group>
        ))}
        <Block at={[0, 1.24, -0.46]} size={[8, 0.043, 0.05]} color={brass} />
        {[-3, -1.8, -0.6, 0.6, 1.8, 3].map((x) => (
          <group key={x} position={[x, 1.24, -0.46]}>
            <Block
              at={[0, -0.1, 0]}
              size={[0.058, 0.25, 0.055]}
              color="#733f32"
            />
            <mesh position={[0, -0.31, 0]}>
              <torusGeometry args={[0.103, 0.022, 12, 40]} />
              <meshStandardMaterial color="#ffdfae" />
            </mesh>
          </group>
        ))}
        <Block at={[0, -1.35, -0.45]} size={[8, 1, 0.5]} color={ink} />
        {Array.from({ length: 13 }, (_, i) => (
          <group key={i} position={[(i - 6) * 0.62, 0, 0]}>
            <Block
              at={[0, -0.51, -0.46]}
              size={[0.619, 0.89, 0.26]}
              color="#225063"
              r={0.105}
            />
            <Block
              at={[0, -0.84, 0.012]}
              size={[0.619, 0.25, 0.89]}
              color="#327084"
              r={0.105}
            />
            <Block
              at={[0, -0.16, -0.333]}
              size={[0.54, 0.014, 0.016]}
              color="#68a09c"
            />
          </group>
        ))}
        <group
          position={[
            portrait ? 0 : Math.min(size.width / size.height, 2.09) * 0.72,
            portrait ? 0.26 : 0,
            0,
          ]}
          scale={portrait ? 0.84 : 1}
        >
          <Passenger stop={stop} still={still} />
          <group position={[0.78, -0.39, 0]} rotation-y={-0.32}>
            <Block at={[0, 0.29, 0]} size={[0.23, 0.18, 0.084]} color={ink} />
            <Block
              at={[0, 0, 0]}
              size={[0.5, 0.65, 0.32]}
              color="#a35332"
              r={0.12}
            />
            <Block
              at={[0, -0.1, 0.18]}
              size={[0.43, 0.34, 0.13]}
              color="#c87a43"
              r={0.06}
            />
            <Block
              at={[0, 0.01, 0.25]}
              size={[0.4, 0.025, 0.015]}
              color={ink}
            />
            <Block
              at={[0, 0.14, 0.16]}
              size={[0.115, 0.08, 0.018]}
              color={brass}
            />
          </group>
        </group>
      </group>
    </>
  );
}
export default function Train(props: Props) {
  return (
    <Canvas
      frameloop={props.still ? 'demand' : 'always'}
      orthographic
      camera={{ position: [0, 0, 5], zoom: 220 }}
      dpr={[1, 1.6]}
      gl={{ antialias: true }}
      flat
    >
      <Carriage {...props} />
    </Canvas>
  );
}
