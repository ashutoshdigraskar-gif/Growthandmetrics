// Canvas set-up without the 3D library: sizing, pause button, and resting off screen.
export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function pauseButton(area, onChange) {
  if (still) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pause";
  button.textContent = "Pause motion";
  let paused = false;
  button.addEventListener("click", () => {
    paused = !paused;
    button.textContent = paused ? "Play motion" : "Pause motion";
    onChange(paused);
  });
  area.append(button);
}

export function canvasStage(box, draw) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  box.append(canvas);
  const c = canvas.getContext("2d");
  let width = 1, height = 1, visible = false, paused = still, frame = 0, last = 0, time = 4;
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
    if (!visible || paused) return;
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
  pauseButton(box.parentElement, (value) => { paused = value; update(); });
  box.classList.add("ready");
}
