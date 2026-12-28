// Contact page: a field of dots rolling to the horizon.
// The pointer raises a soft hill and a click sends out a ring.
import { canvasStage, still } from "./stage-2d.js";

export function mesh(box) {
  const area = box.parentElement;
  const pointer = { x: 0, y: 0, lift: 0, on: 0 };
  const rings = [];
  let clock = 0;
  const color = getComputedStyle(box).color;
  const place = (event) => {
    const b = area.getBoundingClientRect();
    return { x: event.clientX - b.left, y: event.clientY - b.top };
  };
  if (!still) {
    area.addEventListener("pointermove", (event) => Object.assign(pointer, place(event), { on: 1 }));
    area.addEventListener("pointerleave", () => { pointer.on = 0; });
    area.addEventListener("pointerdown", (event) => {
      rings.push({ ...place(event), start: clock });
      if (rings.length > 4) rings.shift();
    });
  }
  canvasStage(box, (c, w, h, t) => {
    clock = t;
    pointer.lift += (pointer.on - pointer.lift) * 0.06;
    const horizon = h * 0.2;
    c.fillStyle = color;
    for (let row = 0; row < 58; row++) {
      const depth = 1 + (57 - row) * 0.115;
      const base = horizon + ((h - horizon) * 1.15) / depth;
      const gap = (Math.max(w / 40, 20) / depth) * 1.7;
      const count = Math.ceil(w / gap / 2) + 1;
      const step = row < 16 ? 2 : 1; // fewer dots where they would merge
      for (let i = -count; i <= count; i += step) {
        const x = w / 2 + i * gap;
        let y = Math.sin(i * 0.3 + t * 0.6 + row * 0.12) * 14 + Math.sin(row * 0.38 - t * 0.9) * 17;
        const d = Math.hypot(x - pointer.x, (base - pointer.y) * 1.8);
        y += pointer.lift * 75 * Math.exp(-(d * d) / 28000);
        for (const ring of rings) {
          const age = t - ring.start;
          if (age > 3) continue;
          const off = Math.hypot(x - ring.x, (base - ring.y) * 1.8) - age * 330;
          y += 34 * (1 - age / 3) * Math.exp(-(off * off) / 1800);
        }
        const size = 3.4 / depth + 0.55;
        c.globalAlpha = Math.min(0.85, 1.05 / depth + 0.1);
        c.beginPath();
        c.arc(x, base - y * (1.6 / depth), size / 2, 0, 7);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  });
}
