import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Color,
  type Group,
  Vector3,
  DepthTexture,
  HalfFloatType,
  Matrix4,
  NoBlending,
  ShaderMaterial,
  WebGLRenderTarget,
} from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

import { SUN_TARGET } from './palette';
import { useLivePalette } from './livePalette';

// Shear world space along the incoming light so every point in the beam
// maps back to the window pane it came through. Clip the camera ray to
// that volume and the scene depth before sampling the visible air.
const windowLight = /* glsl */ `
uniform vec3 sunlight, sunRay;

vec3 paneSpace(vec3 v) {
  return vec3(v.x, v.yz - v.x * sunRay.yz / sunRay.x);
}

float scatteredLight(vec3 eye, vec3 surface) {
  vec3 origin = paneSpace(eye - vec3(-4.10, 2.2, -1.6));
  vec3 ray = paneSpace(surface - eye);
  vec3 inv = 1. / mix(ray, vec3(1e-6), lessThan(abs(ray),vec3(1e-6)));
  vec3 a = (vec3(0., -.99, -.93) - origin) * inv;
  vec3 b = (vec3(8.2, .73, .93) - origin) * inv;
  vec3 lo = min(a,b), hi = max(a,b);
  float start = max(0., max(lo.x,max(lo.y,lo.z)));
  float end = min(1., min(hi.x,min(hi.y,hi.z)));
  if(end <= start) return 0.;

  float sum = 0.;
  const int steps = 16;
  float stride = (end-start)/float(steps);
  for(int i=0; i<steps; i++) {
    vec3 p = origin + ray * (start+(float(i)+.5)*stride);
    // The roller blind ends 0.385 m above the window center.
    float blur = .045 + .04*p.x;
    vec2 edge = vec2(min(p.y+.65,.385-p.y),.58-abs(p.z));
    vec2 aperture = smoothstep(vec2(-blur),vec2(blur),edge);
    vec2 bars = 1.-smoothstep(vec2(0.),vec2(blur+.035),abs(p.yz));
    float panes = (1.-.85*bars.x)*(1.-.85*bars.y);
    float height = 2.2+p.y+p.x*sunRay.y/sunRay.x;
    float falloff = exp(-.32*p.x)*smoothstep(0.,.38,height);
    sum += aperture.x*aperture.y*panes*falloff;
  }
  return sum*stride*length(surface-eye);
}
`;

// Reconstruct view positions from the beauty pass so animated props need
// no extra geometry passes or material overrides.
const fragmentShader = /* glsl */ `
${windowLight}
varying vec2 vUv;
uniform sampler2D beauty, depths;
uniform mat4 projection, inverseProjection, world, worldToHead;

// The depth target can be smaller than the canvas. Always unproject a
// depth sample on its own texel's ray, including the spiral AO samples.
vec3 positionAt(vec2 uv) {
  vec2 size = vec2(textureSize(depths, 0));
  vec2 pixel = clamp(floor(uv * size), vec2(0.), size - 1.);
  vec2 center = (pixel + 0.5) / size;
  float depth = texelFetch(depths, ivec2(pixel), 0).r;
  vec4 p = inverseProjection * vec4(center*2.-1., depth*2.-1., 1.);
  return p.xyz/p.w;
}

// Adjacent screen fragments can share a depth texel. Use actual depth
// neighbors instead of screen derivatives, favoring the same surface at edges.
vec3 tangentAt(vec3 p, vec2 stepUV) {
  vec3 forward = positionAt(vUv + stepUV) - p;
  vec3 backward = p - positionAt(vUv - stepUV);
  return dot(forward,forward) < dot(backward,backward) ? forward : backward;
}

float occlusion(vec3 p, vec3 n, vec3 pos) {
  // Feather the reduction across the cheeks and temples in head-local
  // coordinates. A screen-space mask would also lighten the wall behind him.
  vec3 head = (worldToHead * vec4(pos, 1.)).xyz;
  float face = smoothstep(.025,.10,head.z) *
    (1.-smoothstep(.18,.215,length(head)));
  // Rotate the spiral per pixel with frame-stable interleaved gradient
  // noise so thin silhouettes can't repeat at fixed sample offsets.
  float angle = 6.2831853 * fract(52.9829189 *
    fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
  float sum = 0.;
  vec2 offset = .007 * vec2(cos(angle),sin(angle));
  float radius = mix(.32,.065,face);
  for(int i=0;i<12;i++){
    vec2 uv = vUv + offset * vec2(projection[0][0],projection[1][1]) / -p.z;
    vec3 delta = positionAt(uv)-p;
    float distanceToSample = max(length(delta),0.0001);
    sum += max(dot(n,delta)/distanceToSample-0.075,0.) *
      (1.-smoothstep(0.02,radius,distanceToSample));
    offset = mat2(-0.737,0.676,-0.676,-0.737)*offset*1.25;
  }
  return 1.-min(0.46,sum*0.115)*mix(1.,.12,face);
}

vec3 reflected(vec3 base, vec3 p, vec3 n) {
  vec3 ray = reflect(normalize(p),n);
  float travel = 0.025;
  for(int i=0;i<22;i++){
    vec3 point = p + ray*travel;
    vec4 clip = projection*vec4(point,1.);
    vec2 uv = clip.xy/clip.w*0.5+0.5;
    vec2 edge = min(uv,1.-uv);
    if(clip.w<=0. || min(edge.x,edge.y)<=0.) break;
    float gap = positionAt(uv).z-point.z;
    if(gap>0.){
      float fade = smoothstep(0.,0.06,min(edge.x,edge.y)) *
        (1.-smoothstep(0.04,0.14+travel*0.12,gap)) *
        (1.-smoothstep(0.12,2.,travel));
      vec4 hit = texture2D(beauty,uv);
      return mix(base,hit.rgb,fade*hit.a*0.16);
    }
    travel = travel*1.14+0.012;
  }
  return base;
}

void main(){
  vec4 pixel = texture2D(beauty,vUv);
  if(texture2D(depths,vUv).r<1.){
    vec3 p = positionAt(vUv);
    vec2 texel = 1. / vec2(textureSize(depths, 0));
    vec3 n = cross(tangentAt(p,vec2(texel.x,0.)), tangentAt(p,vec2(0.,texel.y)));
    vec3 normal = n / max(length(n), 1e-12);
    vec3 pos = (world*vec4(p,1.)).xyz;
    // Only the satin floor and desktop reflect nearby objects.
    if((mat3(world)*normal).y>0.99 &&
       (abs(pos.y)<0.002 || abs(pos.y-1.06)<0.002)){
      pixel.rgb = reflected(pixel.rgb,p,vec3(0.,1.,0.) * mat3(world));
    }
    pixel.rgb *= occlusion(p,normal,pos);
    pixel.rgb += sunlight * scatteredLight(world[3].xyz, pos) * pixel.a;
  }
  // The transparent canvas composites over the page in premultiplied sRGB.
  if(pixel.a>0.) pixel.rgb /= pixel.a;
  gl_FragColor = pixel;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb *= pixel.a;
}
`;

function createEffects(desktop: boolean) {
  const target = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    samples: desktop ? 4 : 2,
    depthTexture: new DepthTexture(1, 1),
  });
  const uniforms = {
    sunRay: { value: new Vector3() },
    sunlight: { value: new Color() },
    beauty: { value: target.texture },
    depths: { value: target.depthTexture },
    projection: { value: new Matrix4() },
    inverseProjection: { value: new Matrix4() },
    world: { value: new Matrix4() },
    worldToHead: { value: new Matrix4() },
  };
  const material = new ShaderMaterial({
    uniforms,
    blending: NoBlending,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 vUv;
    void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader,
  });
  const quad = new FullScreenQuad(material);
  return {
    target,
    uniforms,
    quad,
    dispose() {
      target.dispose();
      material.dispose();
      quad.dispose();
    },
  };
}

export function RoomEffects({
  headRef,
  desktop,
  raised,
  reduceMotion,
}: {
  headRef: React.RefObject<Group | null> | null;
  desktop: boolean;
  raised: boolean;
  reduceMotion: boolean;
}) {
  const live = useLivePalette();
  const fade = useRef(0);
  const effects = useMemo(() => createEffects(desktop), [desktop]);
  useEffect(() => () => effects.dispose(), [effects]);
  useFrame(({ gl, scene, camera, size }, delta) => {
    if (!gl.extensions.has('EXT_color_buffer_float')) {
      gl.render(scene, camera);
      return;
    }
    const { target, uniforms, quad } = effects;
    const scale = Math.min(
      gl.getPixelRatio(),
      Math.sqrt((desktop ? 2000000 : 1000000) / (size.width * size.height)),
    );
    target.setSize(
      Math.max(1, Math.round(size.width * scale)),
      Math.max(1, Math.round(size.height * scale)),
    );
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    uniforms.projection.value.copy(camera.projectionMatrix);
    uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
    uniforms.world.value.copy(camera.matrixWorld);
    // The beauty pass has already updated the animated head's world matrix.
    const head = headRef?.current;
    if (head) uniforms.worldToHead.value.copy(head.matrixWorld).invert();
    else uniforms.worldToHead.value.multiplyScalar(0);
    const palette = live.current;
    fade.current = reduceMotion
      ? 1
      : raised
        ? Math.min(1, fade.current + delta * 2.5)
        : 0;
    uniforms.sunRay.value.set(...SUN_TARGET).sub(palette.sunPosition);
    uniforms.sunlight.value
      .copy(palette.sunColor)
      .multiplyScalar(palette.shaftOpacity * fade.current);
    quad.render(gl);
  }, 1);
  return null;
}
