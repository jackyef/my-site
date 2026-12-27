import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';

import { aboutCameraView } from './avatarState';
import {
  CAMERA_VIEWS,
  CAMERA_VIEWS_MOBILE,
  INTRO_CAMERA_POSITION,
  ViewId,
} from './hotspots';

type CameraRigProps = {
  view: ViewId;
  reduceMotion: boolean;
  desktop: boolean;
  // Pixels the canvas overhangs its slot by, top and bottom. Those rows are
  // overscan — somewhere for a zoomed-in room to spill — so framing has to
  // keep measuring itself against the slot, not against the whole canvas.
  bleed: number;
};

const INTRO_DURATION = 1.2;
const FLIGHT_DURATION = 0.7;

// The room is roughly 1.75× wider on screen than it is tall, so a
// portrait viewport crops it badly at the lens desktop uses. Phones get a
// wider one, and the overview pulls back to whatever distance keeps the
// room — hotspot labels included — inside the frame.
const LANDSCAPE_FOV = 38;
const PORTRAIT_FOV = 46;
const PORTRAIT_ASPECT = 1.1;
// Half the room's on-screen extent in world units, measured at the
// overview framing. Trimmed just inside the true silhouette so the bare
// floor corners may run off the edge while the furniture and the hotspot
// labels stay in frame.
const ROOM_HALF_WIDTH = 6.5;
const ROOM_HALF_HEIGHT = 3.6;
const MAX_FIT_PULLBACK = 2.2;

/**
 * The canvas overshoots its slot by `bleed` at the top and at the bottom, so a
 * zoomed-in room spills over the page rather than stopping at a hard edge.
 * Framing keeps measuring itself against the slot; the lens is then widened by
 * exactly the overscan, which puts the room on screen at the size it would
 * have been on a canvas that stopped where the slot does.
 *
 * Everything here is derived from the canvas size, never from `camera.fov` —
 * the camera is mutated from an effect, and the frame loop can freeze the
 * overview position before that effect has landed.
 */
const framing = (width: number, height: number, bleed: number) => {
  const frameHeight = Math.max(1, height - bleed * 2);
  const aspect = width / frameHeight;
  const framedFov = aspect < PORTRAIT_ASPECT ? PORTRAIT_FOV : LANDSCAPE_FOV;
  const extent = Math.tan(MathUtils.degToRad(framedFov) / 2);

  return {
    aspect,
    extent,
    cameraFov: MathUtils.radToDeg(
      2 * Math.atan(extent * (height / frameHeight)),
    ),
  };
};

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

export function CameraRig({
  view,
  reduceMotion,
  desktop,
  bleed,
}: CameraRigProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  // Narrow viewports get the wider lens, and the projection has to be
  // rebuilt whenever the canvas is resized or rotated
  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const { cameraFov } = framing(size.width, size.height, bleed);
    if (Math.abs(camera.fov - cameraFov) < 1e-4) return;
    camera.fov = cameraFov;
    camera.updateProjectionMatrix();
  }, [camera, size, bleed]);

  const lookRef = useRef(new Vector3(...CAMERA_VIEWS.overview.target));
  const positionTarget = useRef(new Vector3());
  const lookTarget = useRef(new Vector3());
  const tweenRef = useRef({
    t: 0,
    startPos: new Vector3(...INTRO_CAMERA_POSITION),
    startLook: new Vector3(...CAMERA_VIEWS.overview.target),
    intro: true,
  });
  const prevViewRef = useRef<ViewId | null>(null);
  // The About view is computed from where he is standing and which side
  // the camera is already on, captured once when the view opens
  const aboutView = useRef<ReturnType<typeof aboutCameraView> | null>(null);

  useFrame((state, delta) => {
    const { camera } = state;
    const tween = tweenRef.current;
    const conf = desktop ? CAMERA_VIEWS[view] : CAMERA_VIEWS_MOBILE[view];

    // A view change starts a fresh tween from wherever the camera is now
    if (prevViewRef.current !== view) {
      tween.intro = prevViewRef.current === null;
      prevViewRef.current = view;
      tween.startPos.copy(camera.position);
      tween.startLook.copy(lookRef.current);
      tween.t = 0;
      aboutView.current =
        view === 'about' ? aboutCameraView(camera.position, desktop) : null;
    }

    if (view === 'about' && aboutView.current) {
      positionTarget.current.copy(aboutView.current.position);
      lookTarget.current.copy(aboutView.current.target);
    } else {
      positionTarget.current.set(...conf.position);
      lookTarget.current.set(...conf.target);
    }

    // Back the overview off until the room's full width fits the frame
    if (view === 'overview' && camera instanceof PerspectiveCamera) {
      // Fit to the slot the room appears to sit in. Fitting the overscan
      // instead would pull the camera back and shrink the room.
      const { aspect, extent } = framing(
        state.size.width,
        state.size.height,
        bleed,
      );
      const reach = Math.max(
        ROOM_HALF_WIDTH / (extent * aspect),
        ROOM_HALF_HEIGHT / extent,
      );
      const distance = positionTarget.current.distanceTo(lookTarget.current);
      const fit = Math.min(MAX_FIT_PULLBACK, Math.max(1, reach / distance));
      if (fit > 1) {
        positionTarget.current
          .sub(lookTarget.current)
          .multiplyScalar(fit)
          .add(lookTarget.current);
      }
    }

    const duration = tween.intro ? INTRO_DURATION : FLIGHT_DURATION;
    tween.t = reduceMotion
      ? 1
      : Math.min(1, tween.t + Math.min(delta, 0.066) / duration);
    const progress = tween.intro
      ? easeOutCubic(tween.t)
      : easeInOutCubic(tween.t);

    camera.position.lerpVectors(
      tween.startPos,
      positionTarget.current,
      progress,
    );
    lookRef.current.lerpVectors(tween.startLook, lookTarget.current, progress);

    camera.lookAt(lookRef.current);
  });

  return null;
}
