// Websites: a jellyfish in a cloudy sky. Scrolling sends large words past behind it,
// then moves it aside for the text.
import { BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, LatheGeometry, Mesh, MeshStandardMaterial, PlaneGeometry, ShaderMaterial, Vector2 } from "three";
import { random, stage } from "./stage.js";

const time = { value: 0 };
const material = (vertexShader, fragmentShader, uniforms = {}) => new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { time, ...uniforms }, transparent: true, side: DoubleSide, depthWrite: false });

const beat = "float beat = sin(time * 1.5);";
const bellVertex = `
  uniform float time; varying vec3 n; varying vec3 eye; varying vec2 u;
  void main() {
    ${beat} u = uv;
    vec3 p = position;
    float rim = smoothstep(0.35, 1.0, uv.y);
    p.xz *= 1.0 + rim * (0.07 * beat);
    p.y += rim * 0.06 * beat + rim * rim * 0.05 * cos(uv.x * 6.2832 * 16.0);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    n = normalize(normalMatrix * normal); eye = normalize(-view.xyz);
    gl_Position = projectionMatrix * view;
  }`;
const bellFragment = `
  uniform float time; varying vec3 n; varying vec3 eye; varying vec2 u;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
  void main() {
    float edge = 1.0 - abs(dot(normalize(n), normalize(eye)));
    float rib = pow(abs(cos(u.x * 3.14159 * 32.0)), 14.0) * smoothstep(0.08, 0.3, u.y);
    vec2 g = vec2(u.x * 96.0, u.y * 26.0); vec2 id = floor(g);
    float spot = smoothstep(0.36, 0.2, length(fract(g) - 0.5 + (hash(id) - 0.5) * 0.4)) * step(0.72, hash(id + 3.0)) * smoothstep(0.1, 0.4, u.y);
    vec3 color = mix(vec3(0.34, 0.37, 0.36), vec3(0.80, 0.96, 0.36), pow(1.0 - edge, 1.4) * 0.75 + u.y * 0.15);
    color = mix(color, vec3(0.97, 0.98, 0.95), pow(edge, 3.0) * 0.8);
    color = mix(color, vec3(0.05, 0.06, 0.06), rib * 0.55 + spot * 0.8);
    float light = max(dot(normalize(n), normalize(vec3(-0.4, 0.9, 0.5))), 0.0);
    gl_FragColor = vec4(color + pow(light, 14.0) * 0.35, 0.80 + edge * 0.2);
  }`;
const strandVertex = `
  uniform float time; uniform float seed; uniform float sway; uniform float frill; varying vec2 u; varying float fold;
  void main() {
    ${beat} u = uv; float k = 1.0 - uv.y;
    vec3 p = position;
    fold = sin(k * 34.0 + seed * 9.0 - time * 1.4) * frill;
    p.x *= 1.0 - k * 0.72;
    p.z += fold * uv.x * 0.16; p.x += fold * (uv.x - 0.5) * 0.10;
    p.x += sin(k * 5.0 - time * 1.25 + seed) * k * sway;
    p.z += cos(k * 4.2 - time * 1.05 + seed * 1.7) * k * sway;
    p.y += beat * 0.05 * (1.0 - k);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const strandFragment = `
  uniform float seed; uniform float frill; varying vec2 u; varying float fold;
  void main() {
    vec3 thin = mix(vec3(0.05, 0.06, 0.06), vec3(0.45, 0.48, 0.47), fract(seed * 3.7));
    vec3 lace = mix(vec3(0.97, 0.98, 0.95), vec3(0.72, 0.90, 0.28), 0.5 + 0.5 * fold);
    gl_FragColor = vec4(mix(thin, lace, frill), mix(0.75, 0.9, frill) * smoothstep(0.0, 0.25, u.y));
  }`;

const skyFragment = `
  uniform float time; varying vec2 u;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
  float cloud(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; } return v; }
  void main() {
    vec2 p = u * vec2(3.4, 2.2);
    float a = cloud(p + vec2(time * 0.012, 0.0)), b = cloud(p * 1.7 + a * 1.6 - vec2(time * 0.018, 0.0));
    float puff = smoothstep(0.32, 0.72, a * 0.55 + b * 0.55);
    vec3 color = mix(vec3(0.70, 0.74, 0.76), vec3(0.97, 0.98, 0.97), puff);
    color = mix(color, vec3(0.92, 0.94, 0.92), smoothstep(0.45, 0.75, b) * 0.35);
    vec2 g = u * vec2(26.0, 14.0); vec2 id = floor(g);
    float star = step(0.93, hash(id)) * smoothstep(0.16, 0.0, length(fract(g) - 0.5));
    color += star * (0.5 + 0.5 * sin(time * 1.5 + hash(id + 4.0) * 40.0)) * 0.4;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }`;
const flat = "varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";

// A word on a curved sheet: its ends come towards the visitor.
const wordVertex = `
  uniform float shift; varying vec2 u;
  void main() {
    u = uv; vec3 p = position; p.x += shift;
    float bend = p.x * p.x;
    p.z += bend * 0.055; p.y *= 1.0 + bend * 0.004; p.y -= max(p.x, 0.0) * bend * 0.0012;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const wordFragment = "uniform sampler2D map; varying vec2 u; void main() { gl_FragColor = vec4(vec3(0.02), texture2D(map, u).a); }";

function sign(text) {
  const canvas = document.createElement("canvas"), c = canvas.getContext("2d");
  const font = '400 420px Anton, "Arial Narrow", sans-serif';
  c.font = font;
  canvas.width = Math.min(4096, Math.ceil(c.measureText(text).width) + 40);
  canvas.height = 512;
  c.font = font;
  c.textBaseline = "middle";
  c.fillText(text, 20, 268, canvas.width - 40);
  const map = new CanvasTexture(canvas);
  map.anisotropy = 8;
  const width = (canvas.width / canvas.height) * 2.75;
  const mesh = new Mesh(new PlaneGeometry(width, 2.75, 80, 1), new ShaderMaterial({ uniforms: { map: { value: map }, shift: { value: 0 } }, vertexShader: wordVertex, fragmentShader: wordFragment, transparent: true, depthWrite: false }));
  mesh.position.z = -2.2;
  mesh.frustumCulled = false;
  return { mesh, width };
}

const ease = (from, to, v) => { const k = Math.min(1, Math.max(0, (v - from) / (to - from))); return k * k * (3 - 2 * k); };

export async function jelly(box) {
  await document.fonts.load("100px Anton");
  const track = box.closest("[data-words]");
  const words = track.dataset.words.split("|").map(sign);
  const gap = 5.2;
  let place = 0;
  for (const w of words) { w.at = place + w.width / 2; place += w.width + gap; }
  const run = place - gap - words[0].width / 2;
  const texts = [...track.querySelectorAll(".drift-text")], caption = track.querySelector(".caption");
  const marks = [...track.querySelectorAll(".ticks i")];
  const rand = random(17);
  const animal = new Group(), blocks = [];
  let wide = true, across = 1, seen = 0;

  const progress = () => {
    const r = track.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  };
  const { scene, begin } = stage(box, {
    fov: 30, startAt: 2,
    layout(camera, { width, height }) {
      wide = width > 680;
      camera.position.set(0, 0, 10);
      across = (width / height) * 2.68;
      blocks.forEach((b) => { b.mesh.position.x = (b.x * 2 - 1) * across; });
    },
    frame(t, pointer) {
      time.value = t;
      seen += (progress() - seen) * 0.12;
      const passing = Math.min(1, seen / 0.6);
      for (const w of words) w.mesh.material.uniforms.shift.value = w.at - words[0].width / 2 - passing * (run + 1) + (1 - Math.min(1, seen * 14)) * 0.4 + ease(0.58, 0.68, seen) * -14;
      const right = ease(0.64, 0.74, seen) - ease(0.82, 0.92, seen), left = ease(0.82, 0.92, seen);
      const close = ease(0.62, 0.74, seen);
      const size = (wide ? 0.82 : 0.62) + close * (wide ? 0.42 : 0.12);
      animal.scale.setScalar(size);
      animal.position.set(
        (right - left) * across * (wide ? 0.4 : 0.12) + Math.sin(t * 0.35) * 0.1 + pointer.x * 0.25,
        (wide ? 1.15 : 1.25) + close * 0.25 - Math.sin(t * 1.5 - 0.6) * 0.08 - pointer.y * 0.12, 0);
      animal.rotation.set(0.14, t * 0.05 + seen * 4, (left - right) * 0.16 + Math.sin(t * 0.4) * 0.05);
      for (const b of blocks) {
        b.mesh.position.y = ((((b.y + t * b.speed + seen * 0.7) % 1) + 1) % 1) * 6.4 - 3.2;
        b.mesh.rotation.set(b.spin + t * 0.4, b.spin + t * 0.3, 0);
      }
      caption?.style.setProperty("opacity", 1 - ease(0.56, 0.64, seen));
      texts[0]?.classList.toggle("on", seen > 0.69 && seen < 0.84);
      texts[1]?.classList.toggle("on", seen > 0.88);
      marks.forEach((m, i) => m.classList.toggle("on", Math.round(seen * (marks.length - 1)) === i));
    },
  });
  const sky = new Mesh(new PlaneGeometry(60, 30), new ShaderMaterial({ uniforms: { time }, vertexShader: flat, fragmentShader: skyFragment, depthWrite: false }));
  sky.position.z = -14;
  sky.renderOrder = -2;
  scene.add(sky);
  for (const w of words) { w.mesh.renderOrder = -1; scene.add(w.mesh); }
  scene.add(new HemisphereLight("#ffffff", "#d5d8d6", 2), animal);
  const sun = new DirectionalLight("#fff", 2);
  sun.position.set(-3, 5, 4);
  scene.add(sun);

  for (let i = 0; i < 26; i++) { // fine tentacles from the rim
    const a = (i / 26) * Math.PI * 2, length = 2.5 + rand() * 1.5;
    const g = new CylinderGeometry(0.012, 0.018, length, 5, 48, true);
    g.translate(0, -length / 2, 0);
    const m = new Mesh(g, material(strandVertex, strandFragment, { seed: { value: i * 1.31 }, sway: { value: 0.2 + rand() * 0.16 }, frill: { value: 0 } }));
    m.position.set(Math.cos(a) * 1.02, 0.02, Math.sin(a) * 1.02);
    animal.add(m);
  }
  for (let i = 0; i < 7; i++) { // lacy arms from the middle
    const a = (i / 7) * Math.PI * 2, length = 2.5 + rand() * 0.9;
    const g = new PlaneGeometry(0.34, length, 8, 90);
    g.translate(0, -length / 2, 0);
    const m = new Mesh(g, material(strandVertex, strandFragment, { seed: { value: i * 2.1 }, sway: { value: 0.22 }, frill: { value: 1 } }));
    m.position.set(Math.cos(a) * 0.24, 0.35, Math.sin(a) * 0.24);
    m.rotation.y = a;
    animal.add(m);
  }
  const profile = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * 1.78;
    profile.push(new Vector2(Math.sin(Math.min(a, 1.72)) * 1.16 * (a > 1.5 ? 1 - (a - 1.5) * 0.28 : 1), Math.cos(a) * 1.02));
  }
  profile[0].x = 0.0001;
  const bell = new Mesh(new LatheGeometry(profile, 256), material(bellVertex, bellFragment));
  bell.renderOrder = 2;
  animal.add(bell);

  const black = new MeshStandardMaterial({ color: "#0a0a0a", roughness: 0.5 });
  for (let i = 0; i < 22; i++) {
    const size = 0.03 + rand() * 0.07;
    const mesh = new Mesh(new BoxGeometry(size, size, size), black);
    mesh.position.z = rand() * 1.5 - 1;
    scene.add(mesh);
    blocks.push({ mesh, x: rand(), y: rand(), speed: 0.008 + rand() * 0.015, spin: rand() * 6 });
  }
  begin();
}
