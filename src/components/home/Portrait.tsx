import { SmartphoneIcon, SmartphoneNfcIcon } from 'lucide-react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Group, MathUtils } from 'three';

import { AvatarHead } from '@/components/resume/CozyRoom/AvatarHead';
import { SceneErrorBoundary } from '@/components/resume/SceneErrorBoundary';

import { useTheme, type Theme } from '@/hooks/useTheme';

// Key light travels from the window to the desk as the room gets darker.
const lighting = {
  light: {
    fill: 1.8,
    key: 2.15,
    x: -4,
    y: 6,
    tint: 0xfff9ef,
    rim: 3,
    edge: 0xfff6e7,
  },
  dim: {
    fill: 1.12,
    key: 1.85,
    x: 4,
    y: 3,
    tint: 0xffdda9,
    rim: 4,
    edge: 0xade6de,
  },
  dark: {
    fill: 0.68,
    key: 1.45,
    x: 3,
    y: -1,
    tint: 0xb8efef,
    rim: 6,
    edge: 0x80e3d9,
  },
};
const rest = { yaw: -0.29, pitch: 0.04 };

function Head({
  theme,
  ready,
  tilt,
}: {
  theme: Theme;
  ready: () => void;
  tilt: boolean;
}) {
  const head = useRef<Group>(null);
  const target = useRef(rest);
  const reduced = useRef(false);
  const { gl, invalidate, camera, size } = useThree();
  const light = lighting[theme];

  useLayoutEffect(() => {
    camera.zoom = (size.width * 780) / 720;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, invalidate, theme]);

  useEffect(() => {
    const canvas = gl.domElement;
    let neutral: { x: number; y: number } | undefined;
    const reset = () => {
      neutral = undefined;
      target.current = rest;
      invalidate();
    };
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      reduced.current = preference.matches;
      reset();
    };
    syncMotion();
    preference.addEventListener('change', syncMotion);
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) reset();
    });
    observer.observe(canvas);
    function canTrack() {
      return !reduced.current && visible && canvas.closest('[data-solid]');
    }
    function follow(event: PointerEvent) {
      if (event.pointerType === 'touch' || !canTrack()) return;
      if (
        event.target instanceof Element &&
        event.target.closest('[data-motion-controls]')
      )
        return;
      const box = canvas.getBoundingClientRect();
      const dx = event.clientX - box.left - box.width / 2;
      const dy = event.clientY - box.top - box.height / 2;
      target.current = {
        yaw: 0.46 * Math.tanh(dx / 285),
        pitch: 0.26 * Math.tanh(dy / 240),
      };
      invalidate();
    }
    function orient({ beta, gamma }: DeviceOrientationEvent) {
      if (beta === null || gamma === null || !canTrack()) return;
      // Calibrate relative to the user's grip and rotate the axes for landscape.
      const angle = MathUtils.degToRad(screen.orientation?.angle ?? 0);
      const x = gamma * Math.cos(angle) + beta * Math.sin(angle);
      const y = beta * Math.cos(angle) - gamma * Math.sin(angle);
      neutral ??= { x, y };
      const yaw = 0.46 * Math.tanh((x - neutral.x) / 24);
      const pitch = rest.pitch + 0.26 * Math.tanh((y - neutral.y) / 22);
      if (
        Math.abs(target.current.yaw - yaw) +
          Math.abs(target.current.pitch - pitch) <
        0.006
      )
        return;
      target.current = { yaw, pitch };
      invalidate();
    }
    if (tilt) {
      window.addEventListener('deviceorientation', orient);
      screen.orientation?.addEventListener('change', reset);
    }
    window.addEventListener('pointermove', follow, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    return () => {
      preference.removeEventListener('change', syncMotion);
      observer.disconnect();
      window.removeEventListener('deviceorientation', orient);
      screen.orientation?.removeEventListener('change', reset);
      window.removeEventListener('pointermove', follow);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
    };
  }, [gl, invalidate, tilt]);

  const velocity = useRef({ yaw: 0, pitch: 0 });
  const painted = useRef(false);
  useFrame((_, delta) => {
    if (!painted.current) {
      painted.current = true;
      ready();
    }
    // During a replay, keep the hidden canvas still and aligned with its grid.
    const solid = gl.domElement.closest('[data-solid]');
    if (!solid) target.current = rest;
    const rotation = head.current!.rotation;
    const { yaw, pitch } = target.current;
    // Keep angular velocity across direction changes. Small steps keep the
    // spring stable when an idle demand-rendered canvas starts up again.
    const speed = velocity.current;
    if (!reduced.current && solid) {
      const elapsed = Math.min(delta, 0.04);
      const steps = Math.max(1, Math.ceil(elapsed * 120));
      const dt = elapsed / steps;
      for (let i = 0; i < steps; i++) {
        speed.yaw += (150 * (yaw - rotation.y) - 16 * speed.yaw) * dt;
        speed.pitch += (185 * (pitch - rotation.x) - 20 * speed.pitch) * dt;
        rotation.y += speed.yaw * dt;
        rotation.x += speed.pitch * dt;
      }
      if (
        Math.abs(rotation.y - yaw) + Math.abs(rotation.x - pitch) > 0.001 ||
        Math.abs(speed.yaw) + Math.abs(speed.pitch) > 0.01
      ) {
        invalidate();
        return;
      }
    }
    rotation.y = yaw;
    rotation.x = pitch;
    speed.yaw = speed.pitch = 0;
  });
  return (
    <>
      <hemisphereLight intensity={light.fill} groundColor={0xffdfcf} />
      <directionalLight
        position={[light.x, light.y, 5]}
        color={light.tint}
        intensity={light.key}
      />
      <directionalLight
        position={[-light.x, 3, -3]}
        color={light.edge}
        intensity={light.rim}
      />
      <group
        ref={head}
        rotation={[rest.pitch, rest.yaw, 0, 'YXZ']}
        scale={[1.83, 1.78, 1.9]}
      >
        {/* A clock-driven blink can freeze halfway on a demand-rendered canvas. */}
        <AvatarHead reduceMotion />
      </group>
    </>
  );
}

export default function Portrait() {
  const { theme } = useTheme();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [tilt, setTilt] = useState(false);
  const [denied, setDenied] = useState(false);
  async function toggleTilt() {
    const sensor =
      window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<PermissionState>;
      };
    try {
      if (
        !tilt &&
        sensor.requestPermission &&
        (await sensor.requestPermission()) !== 'granted'
      ) {
        setDenied(true);
        return;
      }
      setDenied(false);
      setTilt(!tilt);
    } catch {
      setDenied(true);
    }
  }
  if (!theme || failed || !window.WebGL2RenderingContext) return null;
  return (
    <SceneErrorBoundary onError={() => setFailed(true)}>
      <div className="portrait-live" data-ready={ready}>
        <Canvas
          orthographic
          camera={{ position: [0, 0.085, 3] }}
          dpr={[1.5, 2]}
          frameloop="demand"
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              () => setFailed(true),
              { once: true },
            );
          }}
        >
          <Head tilt={tilt} theme={theme} ready={() => setReady(true)} />
        </Canvas>
        {ready && window.DeviceOrientationEvent && (
          <button
            type="button"
            className="portrait-tilt"
            aria-label="Follow device tilt"
            aria-pressed={tilt}
            onClick={toggleTilt}
          >
            {denied ? (
              <span role="status">Tilt blocked</span>
            ) : tilt ? (
              <SmartphoneNfcIcon size={16} />
            ) : (
              <SmartphoneIcon size={16} />
            )}
          </button>
        )}
      </div>
    </SceneErrorBoundary>
  );
}
