// The same for flat canvas drawings, without the 3D library.
import { isStill, onMotion, reduced } from "./motion.js";

export const still = reduced;

export function canvasStage(box, draw) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  box.append(canvas);
  const c = canvas.getContext("2d");
  let width = 1, height = 1, visible = false, frame = 0, last = 0, time = 4;
  const render = () => {
    c.clearRect(0, 0, width, height);
    draw(c, width, height, time);
  };
  const loop = (now) => {
    time += Math.min((now - last) / 1000, 0.05);
    last = now;
    render();
    frame = requestAnimationFrame(loop);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (!visible || isStill() || reduced) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    width = box.clientWidth;
    height = box.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    render();
  }).observe(box);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(box);
  onMotion(update);
  box.classList.add("ready");
}
