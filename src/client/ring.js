// Home: a steel ring on chains with a crew on top and a message painted around it.
import {
  BackSide, BoxGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group,
  HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Object3D, PointLight, RepeatWrapping,
  RingGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3,
} from "three";
import { random, stage, still } from "./stage.js";

const RADIUS = 3, HEIGHT = 1.12, HOLE = 2.62;

function steel(width, height, seed) {
  const rand = random(seed);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d");
  c.fillStyle = "#4d5a50";
  c.fillRect(0, 0, width, height);
  for (let i = 0; i < 2600; i++) { // stains and worn paint
    c.globalAlpha = 0.05 + rand() * 0.13;
    c.fillStyle = ["#1c2a20", "#83937f", "#2c4a34", "#6f7f43", "#101a13"][Math.floor(rand() * 5)];
    c.beginPath();
    c.ellipse(rand() * width, rand() * height, 2 + rand() * 46, 2 + rand() * 16, rand() * 3, 0, 7);
    c.fill();
  }
  for (let i = 0; i < 300; i++) { // drips
    c.globalAlpha = 0.08 + rand() * 0.14;
    c.fillStyle = rand() > 0.4 ? "#0f1812" : "#a3b58f";
    c.fillRect(rand() * width, rand() * height * 0.6, 1 + rand() * 3, 20 + rand() * height * 0.6);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

function message(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 3072;
  canvas.height = 512;
  const c = canvas.getContext("2d");
  c.font = '330px "Permanent Marker"';
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#c4ff00";
  c.shadowColor = "#c4ff00";
  c.shadowBlur = 16;
  c.fillText(text, 1536, 262, 2960);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function worker(rand, coat) {
  const person = new Group();
  const cloth = (color) => new MeshStandardMaterial({ color, roughness: 0.9 });
  const add = (geometry, material, x, y, z, tilt = 0) => {
    const part = new Mesh(geometry, material);
    part.position.set(x, y, z);
    part.rotation.z = tilt;
    person.add(part);
    return part;
  };
  const trousers = cloth("#2b332d"), jacket = cloth(coat), skin = cloth(["#8d5a3c", "#c99573", "#6b4129"][Math.floor(rand() * 3)]);
  add(new CapsuleGeometry(0.042, 0.2, 3, 8), trousers, -0.052, 0.15, 0, 0.06);
  add(new CapsuleGeometry(0.042, 0.2, 3, 8), trousers, 0.052, 0.15, 0, -0.06);
  add(new BoxGeometry(0.1, 0.05, 0.15), cloth("#141815"), -0.06, 0.025, 0.02);
  add(new BoxGeometry(0.1, 0.05, 0.15), cloth("#141815"), 0.06, 0.025, 0.02);
  add(new CapsuleGeometry(0.092, 0.17, 4, 10), jacket, 0, 0.43, 0).scale.z = 0.72;
  const reach = rand();
  add(new CapsuleGeometry(0.033, 0.2, 3, 8), jacket, -0.125, 0.43 + reach * 0.06, 0.02, -0.25 - reach * 0.9);
  add(new CapsuleGeometry(0.033, 0.2, 3, 8), jacket, 0.125, 0.44, 0.02, 0.3 + rand() * 0.5);
  add(new SphereGeometry(0.066, 14, 10), skin, 0, 0.655, 0);
  const hat = new MeshStandardMaterial({ color: "#c4ff00", roughness: 0.45 });
  add(new SphereGeometry(0.082, 16, 8, 0, 7, 0, Math.PI / 2), hat, 0, 0.672, 0);
  add(new CylinderGeometry(0.1, 0.1, 0.012, 18), hat, 0, 0.674, 0.015);
  return person;
}

export async function ring(box) {
  await document.fonts.load('100px "Permanent Marker"');
  const rand = random(5);
  const swing = new Group(), body = new Group();
  let letters, faces = 0, lean = 0;

  const { scene, begin } = stage(box, {
    fov: 30, startAt: still ? 9 : 0,
    layout(camera, { width, height }) {
      const aspect = width / height;
      camera.position.set(0, -2.7, Math.max(12.6, 13.4 / Math.max(aspect, 0.4)));
      camera.lookAt(0, 0.5, 0);
    },
    frame(t, pointer) {
      lean += (pointer.x - lean) * 0.03;
      swing.rotation.z = Math.sin(t * 0.6) * 0.008 + lean * 0.012;
      body.rotation.y = Math.sin(t * 0.35) * 0.07 + lean * 0.12;
      const painted = Math.min(Math.max((t - 0.6) / 2.6, 0), 1);
      letters.geometry.setDrawRange(0, Math.round(painted * faces) * 6);
    },
  });

  scene.add(new HemisphereLight("#dff5e4", "#0b3a20", 1.7));
  const sun = new DirectionalLight("#ffffff", 3.4);
  sun.position.set(-4, 5, 8);
  const glow = new PointLight("#c4ff00", 26, 0, 2);
  glow.position.set(0.5, -3.2, 1);
  scene.add(sun, glow, swing);
  swing.position.y = 9;
  body.position.y = -9;
  swing.add(body);

  const metal = (options) => new MeshStandardMaterial({ metalness: 0.35, roughness: 0.62, ...options });
  const add = (geometry, material, y = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.y = y;
    body.add(mesh);
    return mesh;
  };
  const outside = steel(4096, 512, 3), inside = steel(2048, 256, 8);
  add(new CylinderGeometry(RADIUS, RADIUS, HEIGHT, 128, 1, true), metal({ map: outside, bumpMap: outside, bumpScale: 1.5 }));
  add(new CylinderGeometry(HOLE, HOLE, HEIGHT, 128, 1, true), metal({ map: inside, side: BackSide, color: "#8fa08f" }));
  for (const y of [HEIGHT / 2, -HEIGHT / 2]) {
    const lid = add(new RingGeometry(HOLE, RADIUS + 0.06, 128), metal({ color: "#5c6a5d", side: DoubleSide }), y);
    lid.rotation.x = Math.PI / 2;
    add(new CylinderGeometry(RADIUS + 0.06, RADIUS + 0.06, 0.1, 128, 1, true), metal({ color: "#66756a", side: DoubleSide }), y * 0.93);
  }
  const rivets = new InstancedMesh(new SphereGeometry(0.035, 8, 6), metal({ color: "#8c9b8b" }), 192);
  const at = new Matrix4();
  for (let i = 0; i < 192; i++) {
    const a = ((i % 96) / 96) * Math.PI * 2;
    rivets.setMatrixAt(i, at.makeTranslation(Math.sin(a) * (RADIUS + 0.01), i < 96 ? 0.4 : -0.4, Math.cos(a) * (RADIUS + 0.01)));
  }
  body.add(rivets);

  const arc = 2.1;
  letters = add(
    new CylinderGeometry(RADIUS + 0.012, RADIUS + 0.012, HEIGHT * 0.66, 120, 1, true, -arc / 2, arc),
    new MeshStandardMaterial({ map: message("we build your growth"), transparent: true, roughness: 0.8, emissive: new Color("#6b8c00"), emissiveIntensity: 0.35 }),
  );
  faces = letters.geometry.index.count / 6;

  // Chains from the ring to a point far above the page.
  const link = new TorusGeometry(0.075, 0.024, 6, 12);
  link.scale(0.72, 1.25, 1);
  const top = new Vector3(0, 9, 0), ends = [0.62, -0.62, Math.PI - 0.62, Math.PI + 0.62];
  const perChain = 58;
  const chains = new InstancedMesh(link, metal({ color: "#39443b", roughness: 0.5 }), perChain * ends.length);
  const helper = new Object3D();
  ends.forEach((angle, k) => {
    const from = new Vector3(Math.sin(angle) * 2.82, HEIGHT / 2, Math.cos(angle) * 2.82);
    const up = top.clone().sub(from).normalize();
    for (let i = 0; i < perChain; i++) {
      helper.position.copy(from).addScaledVector(up, 0.08 + i * 0.152);
      helper.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), up);
      helper.rotateY(i % 2 ? Math.PI / 2 : 0);
      helper.updateMatrix();
      chains.setMatrixAt(k * perChain + i, helper.matrix);
    }
  });
  body.add(chains);

  const coats = ["#e9efe6", "#5f7f5f", "#c4ff00", "#93a38f", "#3c5a45", "#d8ddcf", "#7c9a3a", "#4b5a50", "#eef4ea"];
  [-1.2, -0.98, -0.42, -0.24, 0.02, 0.27, 0.46, 0.96, 1.18].forEach((angle, i) => {
    const person = worker(rand, coats[i]);
    person.position.set(Math.sin(angle) * 2.85, HEIGHT / 2, Math.cos(angle) * 2.85);
    person.rotation.y = angle + (rand() - 0.5) * 1.6;
    person.scale.setScalar(1.12 + rand() * 0.12);
    body.add(person);
  });
  begin();
}
