// Home: a steel ring on chains with a crew on top and a message painted around it.
import {
  BackSide, BoxGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group,
  HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Object3D, PointLight, RepeatWrapping,
  PMREMGenerator, RingGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { random, stage, still } from "./stage.js";

const RADIUS = 3, HEIGHT = 1.12, HOLE = 2.62;

function steel(width, height, seed) {
  const rand = random(seed);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d");
  c.fillStyle = "#6d6c69";
  c.fillRect(0, 0, width, height);
  for (let i = 0; i < 2600; i++) { // stains and worn paint
    c.globalAlpha = 0.05 + rand() * 0.13;
    c.fillStyle = ["#2b2a29", "#a8a6a1", "#6a4a35", "#7d5a40", "#161514"][Math.floor(rand() * 5)];
    c.beginPath();
    c.ellipse(rand() * width, rand() * height, 2 + rand() * 46, 2 + rand() * 16, rand() * 3, 0, 7);
    c.fill();
  }
  for (let i = 0; i < 300; i++) { // drips
    c.globalAlpha = 0.08 + rand() * 0.14;
    c.fillStyle = rand() > 0.4 ? "#191614" : "#8a5f42";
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
  const trousers = cloth(["#3d4a5c", "#2c2d30", "#55524a", "#37455a"][Math.floor(rand() * 4)]), jacket = cloth(coat), skin = cloth(["#8d5a3c", "#c99573", "#6b4129"][Math.floor(rand() * 3)]);
  add(new CapsuleGeometry(0.042, 0.2, 3, 8), trousers, -0.052, 0.15, 0, 0.06);
  add(new CapsuleGeometry(0.042, 0.2, 3, 8), trousers, 0.052, 0.15, 0, -0.06);
  add(new BoxGeometry(0.1, 0.05, 0.15), cloth("#141815"), -0.06, 0.025, 0.02);
  add(new BoxGeometry(0.1, 0.05, 0.15), cloth("#141815"), 0.06, 0.025, 0.02);
  add(new CapsuleGeometry(0.092, 0.17, 4, 10), jacket, 0, 0.43, 0).scale.z = 0.72;
  const arm = (side, lift, bend) => { // shoulder, elbow, hand
    const joint = new Group();
    joint.position.set(side * 0.1, 0.535, 0);
    joint.rotation.set(-0.2, 0, side * lift);
    const upper = new Mesh(new CapsuleGeometry(0.034, 0.1, 3, 8), jacket);
    upper.position.y = -0.075;
    const elbow = new Group();
    elbow.position.y = -0.15;
    elbow.rotation.set(-bend, 0, 0);
    const lower = new Mesh(new CapsuleGeometry(0.029, 0.09, 3, 8), jacket);
    lower.position.y = -0.06;
    const hand = new Mesh(new SphereGeometry(0.03, 8, 6), skin);
    hand.position.y = -0.14;
    elbow.add(lower, hand);
    joint.add(upper, elbow);
    person.add(joint);
  };
  const pose = Math.floor(rand() * 4);
  arm(-1, pose === 0 ? 2.5 : 0.22, pose === 0 ? 0.3 : 0.4 + rand());
  arm(1, pose === 1 ? 1.4 : 0.2, pose === 2 ? 2 : 0.5 + rand() * 0.8);
  add(new SphereGeometry(0.066, 14, 10), skin, 0, 0.655, 0);
  const hat = new MeshStandardMaterial({ color: rand() > 0.35 ? "#f3f3ef" : "#c4ff00", roughness: 0.4 });
  add(new SphereGeometry(0.082, 16, 8, 0, 7, 0, Math.PI / 2), hat, 0, 0.672, 0);
  add(new CylinderGeometry(0.1, 0.1, 0.012, 18), hat, 0, 0.674, 0.015);
  return person;
}

export async function ring(box) {
  await document.fonts.load('100px "Permanent Marker"');
  const rand = random(5);
  const swing = new Group(), body = new Group();
  let letters, faces = 0, lean = 0;

  const { scene, renderer, begin } = stage(box, {
    fov: 30, startAt: still ? 9 : 0,
    layout(camera, { width, height }) {
      const aspect = width / height;
      camera.position.set(0, -2.7, Math.max(12.6, 13.4 / Math.max(aspect, 0.4)));
      camera.lookAt(0, 0.5, 0);
    },
    frame(t, pointer) {
      lean += (pointer.x - lean) * 0.035;
      swing.rotation.z = Math.sin(t * 0.6) * 0.01 + lean * 0.055;
      body.rotation.y = Math.sin(t * 0.35) * 0.07 + lean * 0.3;
      body.rotation.z = -lean * 0.03;
      const painted = Math.min(Math.max((t - 0.6) / 2.6, 0), 1);
      letters.geometry.setDrawRange(0, Math.round(painted * faces) * 6);
    },
  });

  scene.add(new HemisphereLight("#ffffff", "#2a2a28", 0.9));
  const sun = new DirectionalLight("#ffffff", 3.4);
  sun.position.set(-4, 5, 8);
  const glow = new PointLight("#c4ff00", 9, 0, 2);
  glow.position.set(0.5, -3.2, 1);
  scene.add(sun, glow, swing);
  scene.environment = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  swing.position.y = 9;
  body.position.y = -9;
  swing.add(body);

  const metal = (options) => new MeshStandardMaterial({ metalness: 0.6, roughness: 0.52, ...options });
  const add = (geometry, material, y = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.y = y;
    body.add(mesh);
    return mesh;
  };
  const outside = steel(4096, 512, 3), inside = steel(2048, 256, 8);
  add(new CylinderGeometry(RADIUS, RADIUS, HEIGHT, 128, 1, true), metal({ map: outside, bumpMap: outside, bumpScale: 1.5 }));
  add(new CylinderGeometry(HOLE, HOLE, HEIGHT, 128, 1, true), metal({ map: inside, side: BackSide, color: "#8c8883" }));
  for (const y of [HEIGHT / 2, -HEIGHT / 2]) {
    const lid = add(new RingGeometry(HOLE, RADIUS + 0.06, 128), metal({ color: "#77736d", side: DoubleSide }), y);
    lid.rotation.x = Math.PI / 2;
    add(new CylinderGeometry(RADIUS + 0.06, RADIUS + 0.06, 0.1, 128, 1, true), metal({ color: "#7f7b75", side: DoubleSide }), y * 0.93);
  }
  const rivets = new InstancedMesh(new SphereGeometry(0.035, 8, 6), metal({ color: "#a09c95" }), 192);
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
  const chains = new InstancedMesh(link, metal({ color: "#4a4744", roughness: 0.5 }), perChain * ends.length);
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

  const coats = ["#a7a49c", "#c4ff00", "#4a453f", "#7a6f60", "#35383d", "#b9b6ae", "#565b61", "#8b8478", "#2f3a4a"];
  [-1.2, -0.98, -0.42, -0.24, 0.02, 0.27, 0.46, 0.96, 1.18].forEach((angle, i) => {
    const person = worker(rand, coats[i]);
    person.position.set(Math.sin(angle) * 2.85, HEIGHT / 2, Math.cos(angle) * 2.85);
    person.rotation.y = angle + (rand() - 0.5) * 1.6;
    person.scale.setScalar(1.04 + rand() * 0.1);
    body.add(person);
  });
  begin();
}
