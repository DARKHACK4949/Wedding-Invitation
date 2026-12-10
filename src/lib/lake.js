import * as THREE from 'three';
import { gsap, $, root, canUseWebGL } from './gsap.js';

/* The hero painting, redrawn in WebGL so only the lake moves:
   slow layered ripples that grow toward the viewer, warm glints that follow
   the lit windows' reflections, and real rings wherever a guest touches the water.
   The sky and the palace stay perfectly still. */

const VERT = /* glsl */`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;        // canvas size in px
uniform float uImgAspect; // image width / height
uniform float uTime;
uniform float uLine;      // shoreline in image space (0 top, 1 bottom)
uniform vec4 uDrops[6];   // x, y (image uv), start time, strength

// cover-fit, positioned like CSS object-position: 50% 60%
vec2 coverUv(vec2 uv){
  float ca = uRes.x / uRes.y;
  vec2 s = ca > uImgAspect ? vec2(1.0, uImgAspect / ca) : vec2(ca / uImgAspect, 1.0);
  vec2 c = s * 0.5 + vec2(0.5, 0.6) * (1.0 - s);
  return c + (uv - 0.5) * s;
}

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  float a = hash(i), b = hash(i + vec2(1,0)), c = hash(i + vec2(0,1)), d = hash(i + vec2(1,1));
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
}

void main(){
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);      // image space, y down
  vec2 iuv = coverUv(uv);

  // water mask with a soft shoreline
  float w = smoothstep(uLine - 0.004, uLine + 0.03, iuv.y);
  float depth = clamp((iuv.y - uLine) / (1.0 - uLine), 0.0, 1.0); // 0 at shore, 1 at viewer
  float persp = mix(0.35, 1.0, depth);

  // layered ambient ripples, compressed near the horizon
  float t = uTime;
  float n = noise(vec2(iuv.x * 6.0, iuv.y * 38.0 / persp - t * 0.35));
  float r1 = sin(iuv.y * 220.0 / persp - t * 1.6 + n * 5.0);
  float r2 = sin(iuv.y * 120.0 / persp + iuv.x * 9.0 - t * 1.1);
  vec2 off = vec2(r1 * 0.0016 + r2 * 0.0011, r1 * 0.0008) * persp;

  // touch rings
  float ringLight = 0.0;
  for (int i = 0; i < 6; i++){
    vec4 d = uDrops[i];
    float age = t - d.z;
    if (d.w <= 0.0 || age < 0.0 || age > 4.0) continue;
    vec2 dv = iuv - d.xy;
    dv.y *= 2.6 / mix(0.35, 1.0, clamp((d.y - uLine) / (1.0 - uLine), 0.0, 1.0)); // flatten into perspective
    float dist = length(dv);
    float front = age * 0.11;
    float ring = sin((dist - front) * 120.0) * exp(-abs(dist - front) * 28.0);
    float fade = exp(-age * 0.9) * d.w;
    off += normalize(dv + 1e-5) * ring * 0.006 * fade;
    ringLight += ring * fade;
  }

  vec2 suv = iuv + off * w;
  suv.y = max(suv.y, uLine + 0.002);              // never pull the palace into the water
  vec3 col = texture2D(uTex, mix(iuv, suv, w)).rgb;

  // glints: brighten where reflections are already warm
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float g = pow(max(0.0, r1 * 0.5 + 0.5), 14.0) * smoothstep(0.45, 0.85, lum);
  col += vec3(1.0, 0.86, 0.6) * g * 0.22 * w * persp;
  col += vec3(1.0, 0.92, 0.75) * max(ringLight, 0.0) * 0.05 * w;

  // gentle vignette at the very bottom so the balcony florals sit on it
  col *= mix(1.0, 0.92, smoothstep(0.9, 1.0, iuv.y));
  gl_FragColor = vec4(col, 1.0);
}
`;

export function initLake() {
  const canvas = $('#lake');
  const img = $('#heroImg');
  if (!canvas || !canUseWebGL()) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const tex = new THREE.Texture(img);
  tex.colorSpace = THREE.NoColorSpace; // pass the painting's pixels through untouched
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.flipY = false; // shader works in image space (y down)

  const drops = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -10, 0));
  const uniforms = {
    uTex: { value: tex },
    uRes: { value: new THREE.Vector2(1, 1) },
    uImgAspect: { value: 1024 / 1536 },
    uTime: { value: 0 },
    uLine: { value: 0.615 },
    uDrops: { value: drops },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  function ready() {
    uniforms.uImgAspect.value = img.naturalWidth / img.naturalHeight;
    tex.image = img;
    tex.needsUpdate = true;
    resize();
    renderer.render(scene, camera);
    root.classList.add('lake-on');
  }
  if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready, { once: true });

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    renderer.setSize(r.width, r.height, false);
    uniforms.uRes.value.set(r.width, r.height);
  }
  new ResizeObserver(resize).observe(canvas);

  // Map a touch to image space using the same cover maths as the shader.
  let dropIndex = 0;
  function addDrop(clientX, clientY, strength = 1) {
    const r = canvas.getBoundingClientRect();
    const u = (clientX - r.left) / r.width, v = (clientY - r.top) / r.height;
    const ca = r.width / r.height, ia = uniforms.uImgAspect.value;
    const s = ca > ia ? [1, ia / ca] : [ca / ia, 1];
    const cx = s[0] / 2 + 0.5 * (1 - s[0]), cy = s[1] / 2 + 0.6 * (1 - s[1]);
    const ix = cx + (u - 0.5) * s[0], iy = cy + (v - 0.5) * s[1];
    if (iy < uniforms.uLine.value) return false;
    drops[dropIndex].set(ix, iy, uniforms.uTime.value, strength);
    dropIndex = (dropIndex + 1) % drops.length;
    return true;
  }

  let lastDrop = 0;
  const arch = $('#arch');
  arch.addEventListener('pointerdown', (e) => { if (addDrop(e.clientX, e.clientY, 1)) hideTouchHint(); });
  arch.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && e.buttons === 0) {
      const now = performance.now();
      if (now - lastDrop > 220) { if (addDrop(e.clientX, e.clientY, 0.35)) lastDrop = now; }
    } else if (e.buttons) {
      const now = performance.now();
      if (now - lastDrop > 120) { if (addDrop(e.clientX, e.clientY, 0.7)) lastDrop = now; }
    }
  });

  let hinted = false;
  function hideTouchHint() { if (!hinted) { hinted = true; gsap.to('#touch', { autoAlpha: 0, duration: 0.4 }); } }

  // Render only while visible and the tab is active.
  let visible = true, raf = 0, t0 = performance.now();
  function frame(now) {
    uniforms.uTime.value = (now - t0) / 1000;
    renderer.render(scene, camera);
    raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
  }
  function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '80px' }).observe(canvas);
  document.addEventListener('visibilitychange', kick);
  kick();

  return {
    // A single welcome ripple near the diyas once the painting is revealed.
    welcome() {
      const r = canvas.getBoundingClientRect();
      gsap.delayedCall(1.6, () => addDrop(r.left + r.width * 0.5, r.top + r.height * 0.84, 0.9));
      gsap.to('#touch', { autoAlpha: 1, duration: 0.8, delay: 3.2 });
    },
  };
}
