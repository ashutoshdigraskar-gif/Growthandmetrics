// Shared set-up for the 3D scenes: size, pointer, and resting when off screen or paused.
import { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { isStill, onMotion, reduced } from "./motion.js";

export const still = reduced;

export function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function stage(box, { fov, startAt = 0, layout, frame, paint }) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 1.75));
  renderer.domElement.setAttribute("aria-hidden", "true");
  box.append(renderer.domElement);
  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.1, 100);
  const pointer = { x: 0, y: 0 };
  const size = { width: 1, height: 1 };
  let time = startAt, last = 0, visible = false;

  const render = () => {
    frame(time, pointer);
    if (paint) paint(renderer, scene, camera, size); else renderer.render(scene, camera);
  };
  const loop = (now) => {
    time += Math.min((now - last) / 1000, 0.05);
    last = now;
    render();
  };
  const update = () => {
    last = performance.now();
    renderer.setAnimationLoop(visible && !isStill() && !reduced ? loop : null);
  };
  if (!reduced) {
    addEventListener("pointermove", (event) => {
      if (!visible) return;
      const r = box.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, ((event.clientX - r.left) / r.width) * 2 - 1));
      pointer.y = Math.max(-1, Math.min(1, ((event.clientY - r.top) / r.height) * 2 - 1));
    }, { passive: true });
  }
  onMotion(update);
  // A paused scene still has to follow the scroll position.
  addEventListener("scroll", () => { if (visible && (reduced || isStill())) render(); }, { passive: true });
  const begin = () => {
    new ResizeObserver(() => {
      size.width = box.clientWidth;
      size.height = box.clientHeight;
      renderer.setSize(size.width, size.height);
      camera.aspect = size.width / size.height;
      layout(camera, size);
      camera.updateProjectionMatrix();
      render();
    }).observe(box);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(box);
    box.classList.add("ready");
  };
  return { scene, camera, renderer, begin };
}
