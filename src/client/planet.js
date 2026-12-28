// Search page: a cratered planet inside a tilted belt of rocks, printed in dots.
import {
  Color, DirectionalLight, Group, IcosahedronGeometry, InstancedMesh, Mesh, MeshStandardMaterial, Object3D,
  OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderTarget,
} from "three";
import { random, stage } from "./stage.js";

const LIGHT = new Vector3(-0.8, 0.5, 0.3).normalize();

function cratered() {
  const rand = random(9);
  const geometry = new SphereGeometry(1, 220, 140);
  const craters = Array.from({ length: 95 }, () => {
    const z = rand() * 2 - 1, a = rand() * Math.PI * 2, s = Math.sqrt(1 - z * z);
    return { at: new Vector3(Math.cos(a) * s, z, Math.sin(a) * s), size: 0.05 + Math.pow(rand(), 3) * 0.33 };
  });
  const p = geometry.attributes.position, v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let lift = Math.sin(v.x * 9 + v.y * 4) * Math.sin(v.y * 11 - v.z * 6) * 0.006;
    for (const c of craters) {
      const d = v.distanceTo(c.at) / c.size;
      if (d < 1) lift -= (1 - d * d) * c.size * 0.32;
      else if (d < 1.5) lift += (1.5 - d) * c.size * 0.2;
    }
    v.multiplyScalar(1 + lift);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function chip(seed) {
  const rand = random(seed), seen = {};
  const geometry = new IcosahedronGeometry(1, 0);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { // move shared corners together
    const key = [p.getX(i), p.getY(i), p.getZ(i)].map((n) => n.toFixed(2)).join();
    const k = (seen[key] ??= 0.6 + rand() * 0.7);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function planet(box) {
  const rand = random(21);
  const target = new WebGLRenderTarget(1, 1);
  const dots = new ShaderMaterial({
    transparent: true, depthTest: false,
    uniforms: { map: { value: target.texture }, size: { value: new Vector2(1, 1) }, cell: { value: 4 } },
    vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `
      uniform sampler2D map; uniform vec2 size; uniform float cell;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main() {
        vec2 grid = gl_FragCoord.xy / cell;
        grid.x += 0.5 * mod(floor(grid.y), 2.0);
        vec2 id = floor(grid);
        vec2 middle = (id + 0.5 - vec2(0.5 * mod(id.y, 2.0), 0.0)) * cell;
        vec4 seen = texture2D(map, middle / size);
        float light = pow(clamp(max(seen.r, seen.g), 0.0, 1.0), 0.75);
        light += (hash(id) - 0.5) * 0.12;
        float radius = 0.62 * sqrt(clamp(light, 0.0, 1.0));
        float dot = smoothstep(radius, radius - 0.22, length(fract(grid) - 0.5));
        vec3 ink = seen.rgb / max(max(seen.r, seen.g), 0.05);
        gl_FragColor = vec4(mix(vec3(0.92, 0.97, 0.9), ink, 0.8), dot * step(0.07, light) * step(0.1, seen.a));
        #include <colorspace_fragment>
      }`,
  });
  const sheet = new Scene(), flat = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  sheet.add(new Mesh(new PlaneGeometry(2, 2), dots));

  const system = new Group();
  const helper = new Object3D(), color = new Color(), place = new Vector3();
  const groups = [2, 5, 13].map((seed, k) => {
    const count = [420, 480, 1700][k];
    const mesh = new InstancedMesh(chip(seed), new MeshStandardMaterial({ flatShading: true, roughness: 1 }), count);
    const rocks = Array.from({ length: count }, () => {
      const radius = 1.55 + Math.pow(rand(), 1.3) * 1.35;
      return {
        radius, angle: rand() * Math.PI * 2, speed: 0.17 / Math.pow(radius, 1.5),
        lift: (rand() - 0.5) * 0.2 * (rand() + 0.3), size: k === 2 ? 0.006 + rand() * 0.012 : 0.014 + Math.pow(rand(), 5) * 0.1,
        spin: rand() * 6, turn: 0.2 + rand() * 0.8, green: rand() > 0.86,
      };
    });
    mesh.frustumCulled = false;
    system.add(mesh);
    return { mesh, rocks };
  });
  const ball = new Mesh(cratered(), new MeshStandardMaterial({ color: "#f4f8ef", roughness: 1 }));
  system.add(ball);
  const sun = LIGHT.clone(), turn = new Object3D();

  const { scene, begin } = stage(box, {
    fov: 28, startAt: 3,
    layout(camera, { width, height }) {
      const wide = width > 900;
      camera.position.set(0, 0, wide ? 10.5 : 13);
      system.position.set(wide ? Math.min(width / height, 2.4) * 1.12 : 0, wide ? 0 : -1.55, 0);
      system.scale.setScalar(wide ? 1.12 : Math.min(1, width / height * 1.9));
    },
    frame(t, pointer) {
      ball.rotation.y = t * 0.05;
      system.rotation.set(0.33 + pointer.y * 0.05, pointer.x * 0.08, -0.3);
      system.updateMatrixWorld();
      turn.quaternion.copy(system.quaternion).invert();
      sun.copy(LIGHT).applyQuaternion(turn.quaternion);
      for (const { mesh, rocks } of groups) {
        rocks.forEach((r, i) => {
          const a = r.angle + t * r.speed;
          place.set(Math.cos(a) * r.radius, r.lift, Math.sin(a) * r.radius);
          helper.position.copy(place);
          helper.rotation.set(r.spin + t * r.turn, r.spin * 2 + t * r.turn * 0.7, 0);
          helper.scale.setScalar(r.size);
          helper.updateMatrix();
          mesh.setMatrixAt(i, helper.matrix);
          const along = place.dot(sun); // behind the planet, in its shadow
          const shaded = along < 0 && place.addScaledVector(sun, -along).length() < 1;
          mesh.setColorAt(i, color.set(r.green ? "#c4ff00" : "#f4f8ef").multiplyScalar(shaded ? 0.1 : 1));
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    },
    paint(renderer, world, camera, { width, height }) {
      const ratio = renderer.getPixelRatio();
      target.setSize(width * ratio, height * ratio);
      dots.uniforms.size.value.set(width * ratio, height * ratio);
      dots.uniforms.cell.value = 2.5 * ratio;
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(world, camera);
      renderer.setRenderTarget(null);
      renderer.render(sheet, flat);
    },
  });
  const light = new DirectionalLight("#ffffff", 2.7);
  light.position.copy(LIGHT);
  scene.add(light, system);
  begin();
}
