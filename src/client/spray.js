// Home: the pointer leaves a trail of spray paint on the wall behind the ring.
import { canvasStage, still } from "./stage-2d.js";

export function spray(box) {
  if (still || !matchMedia("(pointer: fine)").matches) return;
  const drops = [];
  let from = null, clock = 0;
  box.parentElement.addEventListener("pointermove", (event) => {
    const r = box.getBoundingClientRect();
    const to = { x: event.clientX - r.left, y: event.clientY - r.top };
    const far = from ? Math.hypot(to.x - from.x, to.y - from.y) : 0;
    for (let i = 0; from && i < far; i += 5) {
      const x = from.x + ((to.x - from.x) * i) / far, y = from.y + ((to.y - from.y) * i) / far;
      drops.push({ x, y, size: 13 + Math.random() * 8, born: clock, soft: true });
      for (let k = 0; k < 3; k++) {
        const a = Math.random() * 7, d = Math.random() * 34;
        drops.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, size: 0.5 + Math.random() * 1.6, born: clock });
      }
      if (Math.random() < 0.035) drops.push({ x, y, size: 2.5, born: clock, run: 30 + Math.random() * 60 });
    }
    if (drops.length > 2600) drops.splice(0, drops.length - 2600);
    from = to;
  }, { passive: true });
  box.parentElement.addEventListener("pointerleave", () => { from = null; });

  canvasStage(box, (c, w, h, t) => {
    clock = t;
    while (drops.length && t - drops[0].born > 2.6) drops.shift();
    c.fillStyle = c.strokeStyle = "#c4ff00";
    c.lineCap = "round";
    for (const d of drops) {
      const age = (t - d.born) / 2.6, fade = 1 - age * age;
      if (d.run) {
        c.globalAlpha = 0.55 * fade;
        c.lineWidth = d.size;
        c.beginPath();
        c.moveTo(d.x, d.y);
        c.lineTo(d.x, d.y + d.run * Math.min(1, age * 2));
        c.stroke();
        continue;
      }
      c.globalAlpha = (d.soft ? 0.085 : 0.75) * fade;
      c.beginPath();
      c.arc(d.x, d.y, d.size, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
}
