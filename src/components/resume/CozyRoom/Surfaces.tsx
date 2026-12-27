import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  DataTexture,
  EquirectangularReflectionMapping,
  FloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
} from 'three';

import { useLivePalette } from './livePalette';

// Linear radiance panorama. A tall window on -X, warm bounce from the
// floor and a narrow rim light behind the viewer. Keep the background clear.
function studio() {
  const width = 256;
  const height = width / 2;
  const pixels = new Float32Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const latitude = ((y + 0.5) / height - 0.5) * Math.PI;
    for (let x = 0; x < width; x++) {
      const longitude = ((x + 0.5) / width - 0.5) * 2 * Math.PI;
      const windowLight =
        Math.abs(longitude) > 2.82 && Math.abs(latitude - 0.3) < 0.44 ? 5 : 0;
      const rim =
        Math.abs(longitude - 1.1) < 0.09 && Math.abs(latitude - 0.45) < 0.38
          ? 3
          : 0;
      const fill = 0.22 + 0.1 * Math.sin(latitude);
      pixels.set(
        [
          fill + windowLight * 0.84 + rim,
          fill + windowLight * 0.92 + rim * 0.72,
          fill * 0.94 + windowLight + rim * 0.45,
          1,
        ],
        (y * width + x) * 4,
      );
    }
  }
  const map = new DataTexture(pixels, width, height, RGBAFormat, FloatType);
  map.mapping = EquirectangularReflectionMapping;
  map.needsUpdate = true;
  return map;
}

export function StudioLighting() {
  const map = useMemo(studio, []);
  const live = useLivePalette();
  useEffect(() => () => map.dispose(), [map]);
  useFrame(({ scene }) => {
    scene.environmentIntensity = live.current.ambientIntensity * 0.52;
  });
  return <primitive object={map} attach="environment" />;
}

// Periodic grain keeps the joins seamless. Derive tangent normals and
// roughness from the same ridges so the finish follows the wood fibres.
function grain() {
  const size = 256;
  const normals = new Uint8Array(size * size * 4);
  const roughness = new Uint8Array(normals.length);
  const step = (2 * Math.PI) / size;
  function height(x: number, y: number) {
    const v = y + 0.025 * Math.sin(x + 3 * y) + 0.009 * Math.sin(3 * x - 5 * y);
    return (
      Math.sin(13 * v) * 0.5 +
      Math.sin(39 * v + Math.cos(x)) * 0.32 +
      Math.sin(81 * v + 2 * x) * 0.18
    );
  }
  for (let i = 0; i < size * size; i++) {
    const x = (i % size) * step;
    const y = Math.floor(i / size) * step;
    const dx = height(x - step, y) - height(x + step, y);
    const dy = height(x, y - step) - height(x, y + step);
    normals.set([128 + dx * 28, 128 + dy * 28, 255, 255], i * 4);
    roughness.set([0, 206 + 46 * height(x, y), 0, 255], i * 4);
  }
  function texture(data: Uint8Array<ArrayBuffer>) {
    const map = new DataTexture(data, size, size);
    map.wrapS = map.wrapT = RepeatWrapping;
    map.generateMipmaps = true;
    map.minFilter = LinearMipmapLinearFilter;
    map.magFilter = LinearFilter;
    map.needsUpdate = true;
    return map;
  }
  return { normalMap: texture(normals), roughnessMap: texture(roughness) };
}

export function useGrain() {
  const maps = useMemo(grain, []);
  useEffect(
    () => () => {
      maps.normalMap.dispose();
      maps.roughnessMap.dispose();
    },
    [maps],
  );
  return maps;
}
