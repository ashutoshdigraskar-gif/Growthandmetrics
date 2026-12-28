// Website page: a translucent jellyfish drifting in front of the headline.
import { BoxGeometry, CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, LatheGeometry, Mesh, MeshStandardMaterial, PlaneGeometry, ShaderMaterial, Vector2 } from "three";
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
    vec3 color = mix(vec3(0.10, 0.62, 0.30), vec3(0.72, 0.98, 0.12), pow(1.0 - edge, 1.4) * 0.75 + u.y * 0.15);
    color = mix(color, vec3(0.93, 1.0, 0.80), pow(edge, 3.0) * 0.8);
    color = mix(color, vec3(0.02, 0.27, 0.13), rib * 0.55 + spot * 0.8);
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
    vec3 thin = mix(vec3(0.03, 0.33, 0.17), vec3(0.20, 0.72, 0.30), fract(seed * 3.7));
    vec3 lace = mix(vec3(0.95, 1.0, 0.85), vec3(0.55, 0.86, 0.16), 0.5 + 0.5 * fold);
    gl_FragColor = vec4(mix(thin, lace, frill), mix(0.75, 0.9, frill) * smoothstep(0.0, 0.25, u.y));
  }`;

export function jelly(box) {
  const rand = random(17);
  const animal = new Group(), blocks = [];
  const { scene, begin } = stage(box, {
    fov: 30, startAt: 2,
    layout(camera, { width, height }) {
      const wide = width > 900;
      camera.position.set(0, 0, 10);
      const across = (width / height) * 2.68;
      animal.userData.x = wide ? across * 0.44 : across * 0.2;
      animal.userData.y = wide ? 0.95 : -0.75;
      animal.scale.setScalar(wide ? 0.98 : 0.62);
      blocks.forEach((b) => { b.mesh.position.x = (b.x * 2 - 1) * across; });
    },
    frame(t, pointer) {
      time.value = t;
      animal.position.set(animal.userData.x + Math.sin(t * 0.35) * 0.12 + pointer.x * 0.15, animal.userData.y - Math.sin(t * 1.5 - 0.6) * 0.09 - pointer.y * 0.08, 0);
      animal.rotation.set(0.16, t * 0.06, Math.sin(t * 0.4) * 0.07 - 0.08);
      for (const b of blocks) {
        b.mesh.position.y = ((((b.y + t * b.speed) % 1) + 1) % 1) * 6.4 - 3.2;
        b.mesh.rotation.set(b.spin + t * 0.4, b.spin + t * 0.3, 0);
      }
    },
  });
  scene.add(new HemisphereLight("#ffffff", "#bfe8c4", 2), animal);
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

  const black = new MeshStandardMaterial({ color: "#0c1a11", roughness: 0.5 });
  for (let i = 0; i < 22; i++) {
    const size = 0.03 + rand() * 0.07;
    const mesh = new Mesh(new BoxGeometry(size, size, size), black);
    mesh.position.z = rand() * 1.5 - 1;
    scene.add(mesh);
    blocks.push({ mesh, x: rand(), y: rand(), speed: 0.008 + rand() * 0.015, spin: rand() * 6 });
  }
  begin();
}
