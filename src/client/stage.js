// Shared set-up for the 3D scenes: sizing, pointer, pause button, and resting off screen.
import { PerspectiveCamera, Scene, WebGLRenderer } from "three";

export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function random(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function stage(box, { fov, startAt = 0, layout, frame, paint }) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.domElement.setAttribute("aria-hidden", "true");
  box.append(renderer.domElement);
  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 0.1, 100);
  const pointer = { x: 0, y: 0 };
  const size = { width: 1, height: 1 };
  let time = startAt, last = 0, visible = false, paused = still;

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
    renderer.setAnimationLoop(visible && !paused ? loop : null);
  };
  const area = box.parentElement;
  if (!still) {
    area.addEventListener("pointermove", (event) => {
      const r = area.getBoundingClientRect();
      pointer.x = ((event.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = ((event.clientY - r.top) / r.height) * 2 - 1;
    });
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pause";
    button.textContent = "Pause motion";
    button.addEventListener("click", () => {
      paused = !paused;
      button.textContent = paused ? "Play motion" : "Pause motion";
      update();
    });
    area.append(button);
  }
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
