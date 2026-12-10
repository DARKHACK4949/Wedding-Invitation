import * as THREE from 'three';
import { gsap, ScrollTrigger, $, RM, canUseWebGL } from './gsap.js';

/* Sky lanterns as depth-sorted point sprites: each one is drawn in the
   fragment shader (paper body, warm core, flame, soft halo), rises with its
   own drift and flicker, and recedes into the painted sky with distance. */

const VERT = /* glsl */`
attribute vec3 aSeed;     // x phase, y speed, z size
uniform float uTime;
uniform float uH;         // pixel height of the canvas
uniform float uDpr;
varying float vFlick;
varying float vFade;
void main(){
  vec3 p = position;
  float rise = mod(p.y + uTime * aSeed.y, 30.0) - 12.0;
  p.y = rise;
  p.x += sin(uTime * 0.25 + aSeed.x) * 0.9 + sin(uTime * 0.11 + aSeed.x * 2.0) * 0.5;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float dist = -mv.z;
  gl_PointSize = aSeed.z * uH * 0.055 * uDpr / dist;
  vFlick = 0.85 + 0.15 * sin(uTime * (3.0 + aSeed.x) + aSeed.x * 10.0);
  vFade = smoothstep(-12.0, -8.0, rise) * (1.0 - smoothstep(13.0, 18.0, rise)) * clamp(1.4 - dist / 40.0, 0.25, 1.0);
}
`;

const RVERT = /* glsl */`
attribute vec3 aSeed;
attribute float aStart;
uniform float uTime;
uniform float uH;
uniform float uDpr;
varying float vFlick;
varying float vFade;
void main(){
  float age = uTime - aStart;
  vec3 p = position;
  p.y = -9.0 + age * 1.1;
  p.x += sin(age * 0.6 + aSeed.x) * 0.6 + (aSeed.x - 3.14) * age * 0.05;
  p.z = 6.0 - age * 1.4;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSeed.z * uH * 0.055 * uDpr / max(-mv.z, 0.5);
  vFlick = 0.9 + 0.1 * sin(uTime * 4.0 + aSeed.x * 10.0);
  vFade = (age < 0.0 || age > 24.0) ? 0.0 : smoothstep(0.0, 1.2, age) * (1.0 - smoothstep(16.0, 24.0, age));
}
`;

const FRAG = /* glsl */`
precision highp float;
varying float vFlick;
varying float vFade;
void main(){
  vec2 p = gl_PointCoord - vec2(0.5);
  p.y = -p.y;
  // tapered paper body: wider at the top
  float y = p.y;
  float hw = mix(0.16, 0.22, clamp((y + 0.22) / 0.44, 0.0, 1.0));
  float body = step(abs(p.x), hw) * step(-0.22, y) * step(y, 0.24);
  float edge = smoothstep(hw, hw - 0.03, abs(p.x)) * smoothstep(-0.22, -0.18, y) * smoothstep(0.24, 0.2, y);
  float glowIn = exp(-pow(length(vec2(p.x * 1.4, y + 0.14)) * 4.2, 2.0));
  vec3 paper = mix(vec3(0.95, 0.52, 0.22), vec3(1.0, 0.86, 0.55), glowIn);
  float flame = exp(-pow(length(vec2(p.x * 3.0, y + 0.2)) * 9.0, 2.0));
  float halo = exp(-length(p) * 6.0) * 0.55;
  vec3 col = paper * edge + vec3(1.0, 0.95, 0.8) * flame * 1.2 + vec3(1.0, 0.7, 0.35) * halo;
  float a = (edge * 0.95 + flame + halo) * vFade * vFlick;
  if (a < 0.01) discard;
  gl_FragColor = vec4(col * vFlick, a);
}
`;

export function initLanterns() {
  const sky = $('#sky');
  if (!sky || RM || !canUseWebGL()) return null;

  const canvas = document.createElement('canvas');
  sky.appendChild(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: false }); }
  catch (e) { canvas.remove(); return null; }
  const dpr = Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  const N = innerWidth < 600 ? 46 : 70;
  const pos = new Float32Array(N * 3), seed = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const z = -Math.random() * 36 + 4;
    pos.set([(Math.random() - 0.5) * (18 + -z * 0.7), Math.random() * 30, z], i * 3);
    seed.set([Math.random() * 6.28, 0.35 + Math.random() * 0.45, 0.8 + Math.random() * 0.7], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
  const uniforms = { uTime: { value: 0 }, uH: { value: 800 }, uDpr: { value: dpr } };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(geo, mat));

  // Lanterns released by guests lighting a diya: they rise from the bottom centre.
  const RN = 12;
  const rpos = new Float32Array(RN * 3), rseed = new Float32Array(RN * 3), rstart = new Float32Array(RN).fill(-100);
  for (let i = 0; i < RN; i++) { rpos.set([0, -12, 6], i * 3); rseed.set([Math.random() * 6.28, 0.55, 1.5], i * 3); }
  const rgeo = new THREE.BufferGeometry();
  rgeo.setAttribute('position', new THREE.BufferAttribute(rpos, 3));
  rgeo.setAttribute('aSeed', new THREE.BufferAttribute(rseed, 3));
  rgeo.setAttribute('aStart', new THREE.BufferAttribute(rstart, 1));
  const rmat = new THREE.ShaderMaterial({ vertexShader: RVERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(rgeo, rmat));
  let rIndex = 0;

  function resize() {
    const r = sky.getBoundingClientRect();
    if (!r.width) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    uniforms.uH.value = r.height;
  }
  new ResizeObserver(resize).observe(sky);
  resize();

  // Scrolling into the finale slowly tilts the view up into the sky.
  const look = { y: -2 };
  gsap.to(look, { y: 3, ease: 'none', scrollTrigger: { trigger: '#fin', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  let visible = false, raf = 0;
  const t0 = performance.now();
  function frame(now) {
    uniforms.uTime.value = (now - t0) / 1000 + 20;
    camera.position.y += (look.y - camera.position.y) * 0.05;
    camera.lookAt(0, camera.position.y + 2, -10);
    renderer.render(scene, camera);
    raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
  }
  function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '120px' }).observe(sky);
  document.addEventListener('visibilitychange', kick);
  ScrollTrigger.create({ trigger: '#fin', start: 'top 80%', once: true, onEnter: () => gsap.from(canvas, { opacity: 0, duration: 2 }) });

  return {
    release() {
      const a = rgeo.getAttribute('aStart');
      a.array[rIndex] = uniforms.uTime.value;
      a.needsUpdate = true;
      rIndex = (rIndex + 1) % RN;
      kick();
    },
  };
}
