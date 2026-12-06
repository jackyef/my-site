import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { XIcon } from 'lucide-react';
import { motion } from 'motion/react';
import dynamic from 'next/dynamic';
import {
  AmbientLight,
  DirectionalLight,
  Group,
  Object3D,
  Vector3,
} from 'three';

import type { WritingItem } from '@/blog/types';
import { Heading } from '@/components/common/Heading';
import { MotionRoot } from '@/components/MotionRoot';

import { SECTION_TITLES } from '../sectionTitles';
import { ScrollArea } from '../ScrollArea';

// Keep resume copy/data out of the three.js scene chunk until a hotspot opens.
const ResumeSectionContent = dynamic(
  () => import('../sections').then((m) => m.ResumeSectionContent),
  { ssr: false },
);

// Avatar + chess are large and not needed for the first room paint — load
// them as separate chunks so the shell/furniture can mount first.
const Avatar = lazy(() =>
  import('./Avatar').then((m) => ({ default: m.Avatar })),
);
const ChessTable = lazy(() =>
  import('./ChessTable').then((m) => ({ default: m.ChessTable })),
);

/**
 * A rejected Avatar/ChessTable chunk must not tear down the whole WebGL
 * scene via SceneErrorBoundary — the rest of the room stays interactive.
 */
class LazyObjectBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

import { aboutPanelAnchor, isAvatarLive } from './avatarState';
import {
  HOTSPOTS,
  PANEL_GUTTER,
  PANEL_MARGIN,
  PANEL_PLACEMENTS,
  SectionId,
  ViewId,
} from './hotspots';
import { useLivePalette } from './livePalette';
import { SceneHtml } from './SceneHtml';
import {
  Bookshelf,
  Chair,
  Corkboard,
  CornerShelf,
  Desk,
  DeskFan,
  DeskLamp,
  DustMotes,
  Envelopes,
  FloorBooks,
  FloorCushion,
  GameController,
  HotspotGroup,
  IntroPop,
  Keyboard,
  LightShaft,
  MicArm,
  Monitor,
  MouseAndPad,
  Mug,
  Notebook,
  PcTower,
  PictureFrames,
  Plant,
  Poster,
  RoomShell,
  Rug,
  Speakers,
  StringLights,
  WallClock,
  WallWindow,
} from './objects';
type RoomProps = {
  reduceMotion: boolean;
  view: ViewId;
  hovered: SectionId | null;
  // Render section content as a panel inside the scene (desktop)
  panel3d: boolean;
  writings: WritingItem[];
  // Pixels the canvas overhangs its slot by, top and bottom. Panels stay
  // out of the overhang — it runs over the page's own copy.
  bleed: number;
  onHover: (id: SectionId | null) => void;
  onSelect: (id: SectionId) => void;
  onClose: () => void;
  onCycleTheme: () => void;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

const projected = new Vector3();

function ScenePanel({
  section,
  writings,
  bleed,
  onClose,
}: {
  section: SectionId;
  writings: WritingItem[];
  bleed: number;
  onClose: () => void;
}) {
  const placement = PANEL_PLACEMENTS[section];
  const camera = useThree((state) => state.camera);
  const headingId = `scene-panel-${section}`;
  const closeRef = useRef<HTMLButtonElement>(null);
  const anchorRef = useRef<Group>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Send focus into the panel when it opens, and hand it back to the
  // element that opened it once it closes
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(focusTimer);
      if (opener && document.contains(opener)) opener.focus();
    };
  }, []);
  // He stops wherever he was, so About's panel is placed relative to him
  // at the moment it opens rather than at a fixed spot in the room. If the
  // Avatar chunk was still loading, refresh once it publishes a position.
  const anchor = useMemo(
    () =>
      section === 'about'
        ? aboutPanelAnchor(camera.position).toArray()
        : placement.anchor,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const aboutAwaitingAvatar = useRef(section === 'about' && !isAvatarLive());

  // drei drops the overlay at the anchor's projection; the card is then
  // sat beside it in screen pixels, so the gap between object and card is
  // the same whatever the camera and the viewport are doing. It stops
  // following at the edges of the slot rather than sliding out of view.
  useFrame((state) => {
    const group = anchorRef.current;
    const card = cardRef.current;
    if (!group || !card) return;

    if (aboutAwaitingAvatar.current && isAvatarLive()) {
      const next = aboutPanelAnchor(state.camera.position);
      group.position.set(next.x, next.y, next.z);
      aboutAwaitingAvatar.current = false;
    }

    projected.setFromMatrixPosition(group.matrixWorld).project(state.camera);
    const x = (projected.x * 0.5 + 0.5) * state.size.width;
    const y = (0.5 - projected.y * 0.5) * state.size.height;
    const { offsetWidth: width, offsetHeight: height } = card;

    const left = clamp(
      placement.side === 'right' ? x + PANEL_GUTTER : x - PANEL_GUTTER - width,
      PANEL_MARGIN,
      state.size.width - width - PANEL_MARGIN,
    );
    const top = clamp(
      y - height / 2,
      bleed + PANEL_MARGIN,
      state.size.height - bleed - height - PANEL_MARGIN,
    );

    // Single-element 3D tilt — browsers hit-test this correctly, unlike
    // nested matrix3d chains
    card.style.transform =
      `translate3d(${Math.round(left - x)}px, ${Math.round(top - y)}px, 0)` +
      ` perspective(1100px) rotateY(${placement.tilt}deg)`;
  });

  return (
    <group ref={anchorRef} position={anchor}>
      {/* Inert wrapper: the card is offset out of this box, so anything the
          box still covers has to stay clickable */}
      <SceneHtml style={{ pointerEvents: 'none' }} zIndexRange={[40, 0]}>
        <div ref={cardRef} className="pointer-events-auto">
          <MotionRoot>
            <motion.div
              role="dialog"
              aria-modal="false"
              aria-labelledby={headingId}
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 480, damping: 32 }}
              className="flex w-[360px] flex-col overflow-hidden rounded-2xl border border-(--color-border) bg-(--color-bg-panel) shadow-(--shadow-lg)"
              onClick={(event) => event.stopPropagation()}
              onPointerDown={(event) => event.stopPropagation()}
              onPointerUp={(event) => event.stopPropagation()}
              onPointerMove={(event) => event.stopPropagation()}
              onWheel={(event) => event.stopPropagation()}
            >
              {/* The title bar scrolls with the content rather than sitting
                  beside it, so a wheel anywhere over the card reaches the one
                  scroll surface — and the section keeps naming itself, and
                  stays closeable, however far down the reader is */}
              <ScrollArea className="max-h-[430px]">
                <div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-(--color-bg-panel) px-5 pt-4 pb-3">
                  <Heading level={3} as="h2" id={headingId}>
                    {SECTION_TITLES[section]}
                  </Heading>
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label={`Close ${SECTION_TITLES[section]}`}
                    onClick={onClose}
                    className="cursor-pointer rounded-full p-1.5 text-(--color-ink-3) transition-[color,background-color,transform] duration-150 hover:bg-(--color-bg-hover) hover:text-(--color-ink) active:scale-[0.96]"
                  >
                    <XIcon size={18} aria-hidden="true" />
                  </button>
                </div>
                <div className="px-5 pb-5">
                  <ResumeSectionContent section={section} writings={writings} />
                </div>
              </ScrollArea>
            </motion.div>
          </MotionRoot>
        </div>
      </SceneHtml>
    </group>
  );
}

/**
 * Ambient + sun/moon lighting, eased toward the active theme every frame.
 * The directional light tracks the palette's sun position outside the
 * window and aims into the room, so shadows genuinely follow the light.
 */
function Lighting() {
  const live = useLivePalette();
  const ambientRef = useRef<AmbientLight>(null);
  const sunRef = useRef<DirectionalLight>(null);
  const sunTarget = useMemo(() => {
    const target = new Object3D();
    target.position.set(1.5, 0.2, 0.5);
    return target;
  }, []);

  useFrame(() => {
    const palette = live.current;
    const ambient = ambientRef.current;
    if (ambient) {
      ambient.color.copy(palette.ambientColor);
      ambient.intensity = palette.ambientIntensity;
    }
    const sun = sunRef.current;
    if (sun) {
      sun.color.copy(palette.sunColor);
      sun.intensity = palette.sunIntensity;
      sun.position.copy(palette.sunPosition);
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={1} />
      <directionalLight
        ref={sunRef}
        position={[-9, 9, -0.6]}
        target={sunTarget}
        intensity={3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.00005}
        shadow-normalBias={0.06}
      />
      <primitive object={sunTarget} />
    </>
  );
}

export function Room({
  reduceMotion,
  view,
  hovered,
  panel3d,
  writings,
  bleed,
  onHover,
  onSelect,
  onClose,
  onCycleTheme,
}: RoomProps) {
  const hotspotProps = (
    id: SectionId,
    introDelay: number,
    center: [number, number, number],
  ) => ({
    id,
    hovered: hovered === id,
    introDelay,
    center,
    reduceMotion,
    onHover,
    onSelect,
  });

  return (
    <>
      <Lighting />

      <RoomShell />
      <IntroPop delay={0.06} reduceMotion={reduceMotion}>
        <Rug />
      </IntroPop>
      <IntroPop delay={0.16} reduceMotion={reduceMotion}>
        <Desk />
      </IntroPop>
      <IntroPop delay={0.24} reduceMotion={reduceMotion}>
        <Chair />
      </IntroPop>
      <IntroPop delay={0.2} reduceMotion={reduceMotion}>
        <WallWindow reduceMotion={reduceMotion} />
      </IntroPop>
      <IntroPop delay={0.38} reduceMotion={reduceMotion}>
        <Keyboard />
      </IntroPop>
      <IntroPop delay={0.4} reduceMotion={reduceMotion}>
        <MouseAndPad />
      </IntroPop>
      <IntroPop delay={0.5} reduceMotion={reduceMotion}>
        <MicArm />
      </IntroPop>
      <IntroPop delay={0.44} reduceMotion={reduceMotion}>
        <Speakers />
      </IntroPop>
      <IntroPop delay={0.46} reduceMotion={reduceMotion}>
        <DeskFan />
      </IntroPop>
      <IntroPop delay={0.52} reduceMotion={reduceMotion}>
        <GameController />
      </IntroPop>
      <IntroPop delay={0.34} reduceMotion={reduceMotion}>
        <PcTower />
      </IntroPop>
      <IntroPop delay={0.4} reduceMotion={reduceMotion}>
        <CornerShelf />
      </IntroPop>
      <IntroPop delay={0.44} reduceMotion={reduceMotion}>
        <Notebook />
      </IntroPop>
      <IntroPop delay={0.42} reduceMotion={reduceMotion}>
        <Mug reduceMotion={reduceMotion} />
      </IntroPop>
      <IntroPop delay={0.46} reduceMotion={reduceMotion}>
        <DeskLamp onCycleTheme={onCycleTheme} />
      </IntroPop>
      <IntroPop delay={0.42} reduceMotion={reduceMotion}>
        <Plant />
      </IntroPop>
      <IntroPop delay={0.28} reduceMotion={reduceMotion}>
        <Poster />
      </IntroPop>
      <IntroPop delay={0.32} reduceMotion={reduceMotion}>
        <PictureFrames />
      </IntroPop>
      <IntroPop delay={0.36} reduceMotion={reduceMotion}>
        <WallClock />
      </IntroPop>
      <IntroPop delay={0.48} reduceMotion={reduceMotion}>
        <StringLights />
      </IntroPop>
      <IntroPop delay={0.46} reduceMotion={reduceMotion}>
        <FloorBooks />
      </IntroPop>
      <IntroPop delay={0.5} reduceMotion={reduceMotion}>
        <FloorCushion />
      </IntroPop>
      <LazyObjectBoundary>
        <Suspense fallback={null}>
          <IntroPop delay={0.56} reduceMotion={reduceMotion}>
            <ChessTable />
          </IntroPop>
        </Suspense>
      </LazyObjectBoundary>

      <HotspotGroup {...hotspotProps('projects', 0.34, [1.3, 1.55, -3.55])}>
        <Monitor reduceMotion={reduceMotion} />
      </HotspotGroup>
      <HotspotGroup {...hotspotProps('career', 0.38, [2.95, 2.2, -4.14])}>
        <Corkboard hovered={hovered === 'career'} reduceMotion={reduceMotion} />
      </HotspotGroup>
      <HotspotGroup {...hotspotProps('writing', 0.3, [-3.8, 1.15, 1.5])}>
        <Bookshelf
          hovered={hovered === 'writing'}
          reduceMotion={reduceMotion}
        />
      </HotspotGroup>
      {/* He wanders on his own, so he carries his own hover/click
          handling and label rather than sitting in a static hotspot */}
      <LazyObjectBoundary>
        <Suspense fallback={null}>
          <Avatar
            hovered={hovered === 'about'}
            active={view === 'about'}
            showLabel={view === 'overview'}
            reduceMotion={reduceMotion}
            onHover={onHover}
            onSelect={onSelect}
          />
        </Suspense>
      </LazyObjectBoundary>
      <HotspotGroup {...hotspotProps('contact', 0.48, [-0.38, 1.15, -2.32])}>
        <Envelopes />
      </HotspotGroup>

      <LightShaft />
      <DustMotes reduceMotion={reduceMotion} />

      {panel3d && view !== 'overview' && (
        <ScenePanel
          key={view}
          section={view}
          writings={writings}
          bleed={bleed}
          onClose={onClose}
        />
      )}

      {view === 'overview' &&
        HOTSPOTS.filter((hotspot) => hotspot.id !== 'about').map(
          (hotspot, i) => (
            <group key={hotspot.id} position={hotspot.labelPosition}>
              <SceneHtml center distanceFactor={10} zIndexRange={[40, 0]}>
                <MotionRoot>
                  <motion.button
                    type="button"
                    initial={
                      reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                      // Delay only the entrance — hover/tap stay instant
                      transition: {
                        delay: reduceMotion ? 0 : 0.75 + i * 0.07,
                        duration: 0.25,
                        ease: 'easeOut',
                      },
                    }}
                    whileHover={
                      reduceMotion ? undefined : { y: -2, scale: 1.04 }
                    }
                    whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                    // `distanceFactor` scales these with the camera, so their
                    // on-screen size is well under the drawn box — they measured
                    // 29×11px on a phone. The pseudo-element buys back some
                    // slack for imprecise pointers; it cannot buy 44px without
                    // making the labels dominate the room, so the chip row under
                    // the canvas stays the full-size path to every section.
                    //
                    // Vertical only. A symmetric `-inset-3` grew the area
                    // sideways too, and "Projects" and "Career" sit close enough
                    // in the scene that their extended areas overlapped —
                    // whichever painted last would have swallowed taps meant for
                    // the other.
                    className="relative cursor-pointer whitespace-nowrap rounded-full border border-(--color-border-hi) bg-(--color-bg-panel) px-3 pt-[7px] pb-[5px] text-[12px] leading-none font-medium text-(--color-ink-2) shadow-(--shadow-md) transition-colors after:absolute after:-inset-y-3 after:inset-x-0 after:content-[''] hover:border-(--color-accent) hover:text-(--color-accent-text)"
                    onMouseEnter={() => onHover(hotspot.id)}
                    onMouseLeave={() => onHover(null)}
                    onClick={(event) => {
                      // Keep the click from bubbling to the canvas container,
                      // where r3f would treat it as a "pointer missed" and
                      // immediately close the section again
                      event.stopPropagation();
                      onSelect(hotspot.id);
                    }}
                  >
                    {hotspot.label}
                  </motion.button>
                </MotionRoot>
              </SceneHtml>
            </group>
          ),
        )}
    </>
  );
}
