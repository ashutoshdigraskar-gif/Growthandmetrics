// Moving backgrounds: ring, planet, wave mesh, jellyfish, edge light and electric logo.
// Each one runs only while it is on screen, can be paused, and stays still
// for visitors who ask their device for less motion.
const GREEN = "#c4ff00";
const LOGO = "M 414.3 140.3 C 413.1 140.7, 411.4 141.4, 410.3 141.8 C 409.1 142.1, 406.8 143, 405 143.7 C 403.2 144.4, 401 145.2, 400 145.5 C 399 145.9, 397.3 146.6, 396.2 147.1 C 395.1 147.6, 394 148, 393.7 148 C 393.4 148, 386.7 150.5, 380.5 153 C 379.3 153.5, 377 154.4, 375.5 154.9 C 371.5 156.4, 357 162, 355.3 162.8 C 354.4 163.1, 353.1 163.6, 352.4 163.8 C 351.6 164, 350.2 164.5, 349.1 165.1 C 348.1 165.6, 346.9 166, 346.5 166 C 346.1 166, 345.5 166.2, 345.2 166.5 C 345 166.7, 343.6 167.3, 342.3 167.8 C 335.7 170.1, 334.9 170.4, 334.2 171.1 C 333.5 171.8, 333.6 172, 334.8 172.8 C 336.3 173.7, 344.1 177.8, 349.9 180.7 C 351.6 181.6, 353 182.6, 353 183 C 353 183.8, 342.1 197.6, 334.8 206 C 320.4 222.6, 305.9 237.1, 285.4 255.6 C 279 261.4, 258.7 277.5, 257.8 277.5 C 257 277.5, 254 274.1, 254 273.2 C 254 272.9, 254.8 271.1, 255.7 269.2 C 258.6 263.3, 259.7 260, 258.9 259.4 C 258 258.9, 251.2 258.9, 250 259.5 C 249.5 259.7, 248.9 260.6, 248.6 261.5 C 248.3 262.3, 247.7 263.7, 247.4 264.5 C 246.7 266.6, 246 266.4, 242.8 263 C 239.6 259.6, 239.4 258.9, 241.6 257.6 C 250.5 252.4, 252.2 243.2, 245.6 236.4 C 239.3 229.9, 225.8 231.9, 221.2 240.1 C 219.1 244, 219.2 249.6, 221.5 253.5 C 223.2 256.3, 223.2 257.3, 221.4 258 C 220.1 258.5, 216.8 261.9, 215 264.5 C 213.1 267.2, 213.2 274.9, 215.1 277.8 C 217.2 280.9, 220.5 283.8, 223 284.5 C 224.2 284.8, 225.9 285.3, 226.7 285.6 C 230.9 286.9, 239.2 285.3, 243.3 282.4 C 245.9 280.7, 246 280.7, 247.4 282.2 C 249.1 283.9, 248.8 284.6, 245.4 286.8 C 243.7 288, 240.4 290.2, 238.3 291.7 C 229.1 298.2, 212.1 309, 209.7 309.8 C 209.2 310, 208.4 310.4, 208 310.8 C 207.6 311.1, 205.8 312.2, 204 313.1 C 202.2 314.1, 199.8 315.4, 198.8 316 C 193.7 318.9, 189.3 321.2, 184.5 323.6 C 167.5 331.8, 168.2 331.4, 159.3 335.1 C 157.9 335.7, 155.8 336.6, 154.6 337.1 C 153.5 337.6, 152.2 338, 151.9 338 C 151.5 338, 151 338.2, 150.7 338.4 C 150.5 338.7, 149.3 339.2, 148.3 339.5 C 147.2 339.8, 145.1 340.5, 143.8 341 C 141.3 341.9, 137 343.2, 131.5 344.7 C 130 345.2, 127.6 345.6, 126.3 345.8 C 124.9 346, 122.6 346.4, 121.3 346.8 C 118.1 347.6, 105.3 348.8, 98.8 348.7 C 88.8 348.7, 76.2 347, 68.3 344.5 C 61.7 342.5, 49.6 335.4, 47.9 332.6 C 47.3 331.8, 46.5 331.8, 46.5 332.8 C 46.5 335.5, 54.2 344.3, 59.8 348.1 C 63.1 350.3, 70.5 354, 71.7 354 C 71.9 354, 73.1 354.4, 74.2 354.9 C 77 356.2, 82.6 358, 83.8 358 C 84.3 358, 86.1 358.4, 87.8 358.8 C 98.4 361.6, 121.3 361.6, 134 358.8 C 135.8 358.4, 137.8 358, 138.4 358 C 139 358, 142.3 357.2, 145.6 356.2 C 149 355.2, 152.4 354.2, 153.3 354 C 154.1 353.8, 155.7 353.2, 156.8 352.8 C 157.8 352.4, 159.1 352, 159.5 352 C 160.3 352, 164.9 350.3, 172.9 347 C 174.2 346.5, 176.7 345.5, 178.5 344.8 C 183.4 342.9, 188.5 340.6, 202 334 C 209.6 330.3, 229.3 319, 239.1 312.7 C 241.1 311.4, 243.7 309.8, 244.8 309.1 C 245.8 308.4, 247.4 307.4, 248.3 306.8 C 249.1 306.2, 253 303.6, 257 300.9 C 265.5 295.2, 269.8 292.1, 272.5 290 C 273.6 289.1, 276.1 287.3, 278.1 286 C 282.2 283.3, 290.1 277.2, 301.5 268 C 311.9 259.7, 313.4 258.5, 319.5 253.3 C 322.4 250.8, 325.8 247.9, 327 246.9 C 329.9 244.5, 330.7 243.8, 337.5 237.5 C 347.8 228.1, 352.1 224, 365.2 211.3 C 372.3 204.4, 378.4 198.7, 378.7 198.6 C 379 198.5, 381.4 200.6, 384 203.2 C 386.6 205.9, 388.9 208, 389.1 208 C 389.5 208, 390.9 205, 394.2 197.3 C 395.5 194.2, 396.8 191.1, 397.2 190.3 C 398.1 188.2, 398.8 186.5, 400.8 181.5 C 401.8 179.2, 402.8 176.6, 403.2 175.8 C 404.3 173.5, 407.4 166, 408.2 163.7 C 408.6 162.6, 409.1 161.2, 409.4 160.7 C 409.7 160.2, 410.3 158.6, 410.9 157.3 C 411.5 155.9, 412.9 152.6, 414 150 C 415.1 147.4, 416 145.1, 416 144.8 C 416 144.6, 416.4 143.6, 416.8 142.7 C 418.2 139.8, 417.5 139.1, 414.3 140.3 M 137.3 183.8 C 134.2 184.1, 131.1 184.5, 130.3 184.7 C 121.1 186.8, 115.5 188.5, 110.3 190.8 C 109.4 191.1, 107.7 191.8, 106.5 192.3 C 104.4 193.1, 103.3 193.7, 97.7 196.8 C 71.5 211.2, 50.8 239.8, 46.6 267.3 C 44.4 281.4, 44.7 290.8, 47.9 305.3 C 49.8 313.7, 57.2 330.9, 61.2 336.3 C 63.1 338.7, 70 340.9, 81.8 343 C 86.5 343.9, 105.5 344.2, 111.3 343.5 C 121.4 342.3, 127.7 341, 138.8 338 C 142.4 337, 143.2 336, 140.3 336 C 136.2 336, 126.3 333.3, 121 330.7 C 105.1 322.9, 95.3 310.8, 90.4 292.8 C 89.3 288.5, 89.6 274.2, 90.9 269.4 C 96.8 248.4, 113.6 232.3, 135 227.1 C 144.8 224.8, 143.6 224.8, 184.1 224.6 L 222.9 224.4 224.9 221.8 C 225.9 220.4, 228.5 216.9, 230.5 214 C 232.6 211.1, 234.9 207.8, 235.7 206.7 C 236.6 205.6, 238.4 203, 239.9 201 C 241.3 198.9, 244.5 194.4, 247 190.8 C 249.5 187.3, 251.7 184.1, 251.8 183.7 C 252.2 182.7, 145.8 182.8, 137.3 183.8 M 438 184.7 C 430.4 185.9, 423.4 188.8, 417 193.4 C 413.5 196, 411.1 198.5, 402 209 C 400.2 211.1, 398.4 213.1, 398 213.5 C 397.6 213.9, 396.6 215.1, 395.7 216.1 C 394.2 217.9, 378.2 236.1, 374.7 240 C 373.6 241.2, 370.3 244.8, 367.5 248 C 358.4 258.2, 354.8 262.2, 351.7 265.5 L 348.6 268.8 340.4 260.6 C 335.9 256.2, 332 252.5, 331.7 252.5 C 331.5 252.5, 330.1 253.6, 328.8 254.8 C 325.7 257.6, 307.6 272.8, 302.6 276.7 C 300.6 278.3, 299 279.8, 299 280.1 C 299 281.3, 335.8 318, 337 318 C 337.4 318, 340.1 316.1, 343.1 313.9 C 346 311.6, 349 309.3, 349.8 308.6 C 350.6 308, 353.2 306.1, 355.5 304.3 C 357.8 302.5, 361.3 299.8, 363.3 298.3 C 365.2 296.8, 368.6 294.2, 370.8 292.5 C 372.9 290.8, 378.6 286.5, 383.3 282.9 C 387.9 279.4, 394.7 274.2, 398.3 271.5 C 414.3 259.1, 414.3 259.1, 414.7 260.3 C 414.9 260.7, 415 287.7, 415 320.3 L 415 379.5 432.5 379.5 L 450 379.5 449.9 281.9 L 449.8 184.3 446 184.2 C 443.9 184.1, 440.3 184.4, 438 184.7 M 257.2 189.8 C 255 192.7, 252.3 196.4, 251.2 197.9 C 248.9 201.1, 236.9 217.4, 233.9 221.3 C 231.3 224.7, 231.4 225, 235.1 225 C 245.4 225, 255.3 230.3, 262 239.3 C 265.3 243.7, 268 250.1, 268 253.4 C 268 254.1, 269.1 255.4, 271 257 C 274.3 259.7, 274.6 259.8, 275.6 258.9 C 276 258.5, 277.7 257, 279.5 255.5 C 281.3 254, 282.9 252.6, 283 252.5 C 283.1 252.4, 284.9 250.8, 287 249 C 289.1 247.2, 291.1 245.4, 291.5 245 C 291.9 244.6, 294.4 242.3, 297 240 C 299.6 237.7, 303 234.5, 304.6 233 L 307.6 230.2 284.8 207.5 C 272.2 195, 261.8 184.7, 261.5 184.6 C 261.3 184.5, 259.3 186.9, 257.2 189.8 M 232.4 241.8 C 230.7 242.7, 230 244, 230 246.3 C 230 248.3, 231.6 251.5, 233 252.4 C 235.4 253.9, 240 249.6, 240 246.1 C 240 243.8, 239.7 243.4, 237.5 242.1 C 235.5 240.8, 234.3 240.8, 232.4 241.8 M 148.4 262.6 C 128.1 289.7, 123.5 296, 123.5 296.6 C 123.5 296.8, 134.8 297, 148.6 297.1 L 173.8 297.3 173.9 310.6 C 174 318, 174.1 324, 174.2 324 C 174.5 324, 192.2 314.7, 195.3 313 C 196.3 312.4, 198.4 311.2, 199.8 310.5 C 201.1 309.8, 203.1 308.7, 204.1 308.1 C 205.2 307.5, 206.8 306.6, 207.8 306 C 220.7 298.6, 221.9 297.6, 218.6 297 C 214.1 296, 208.1 291.9, 204.6 287.2 C 201.1 282.5, 199.8 278.3, 199.8 271.8 C 199.8 267.2, 200 266, 201.8 260.1 L 202.1 259 176.6 259 L 151.1 259 148.4 262.6 M 226.9 265.4 C 223.5 269, 223.8 273.6, 227.4 275.6 C 229.2 276.5, 235.6 276.4, 237.2 275.3 C 239.1 274.1, 238.9 273.4, 234.4 268.5 C 229.8 263.6, 228.9 263.2, 226.9 265.4 M 401.8 280.7 C 399.3 282.2, 396.7 283.7, 396 284.1 C 393.9 285.3, 390.8 287.1, 389.3 288 C 388.4 288.5, 386.1 289.9, 384.1 291 C 382.1 292.1, 380.3 293.5, 380 294 C 379.7 294.6, 379.5 310, 379.5 337 L 379.5 379 380.8 379.5 C 382.9 380.3, 406.8 380.1, 407.4 379.3 C 408.4 378.2, 408 278.3, 407 278.1 C 406.6 278.1, 404.2 279.2, 401.8 280.7 M 290.8 286.1 C 289.4 287.2, 286.9 289.1, 285.3 290.3 C 283.6 291.6, 281.6 293.1, 280.8 293.7 C 277.9 295.9, 267.1 303.6, 261.6 307.2 L 256 311 256.1 345.1 L 256.3 379.3 275.2 379.4 C 286.3 379.5, 294.3 379.3, 294.5 379.1 C 295.1 378, 294.5 284, 293.9 284 C 293.5 284.1, 292.1 285, 290.8 286.1 M 368.3 306.3 C 365.6 307.8, 364.8 308.2, 362 310 C 360.5 311, 358.9 312, 358.5 312.1 C 358.1 312.3, 356.9 313, 355.9 313.6 C 351.3 316.4, 345.7 319.8, 345.3 319.9 C 345 320, 344.2 320.6, 343.6 321.2 L 342.5 322.2 342.5 350.6 C 342.5 377.2, 342.6 379.1, 343.4 379.4 C 345 380, 370.5 379.8, 370.9 379.2 C 371.1 378.8, 371.3 362.2, 371.3 342.2 C 371.2 302.1, 371.5 304.6, 368.3 306.3 M 239.7 322.5 C 235.8 325.3, 226.2 331, 217.8 335.8 C 214.2 337.7, 199.7 345.1, 197.2 346.1 C 193.7 347.6, 186.8 350.6, 184.1 351.8 C 182.7 352.5, 181.2 353, 181 353 C 180.7 353, 180.1 353.2, 179.6 353.4 C 173.3 356.7, 154.5 362.5, 143.3 364.7 C 120.6 369.2, 105.3 369.1, 84.1 364.1 C 82 363.6, 83.3 364.8, 87.9 367.4 C 101.1 375, 113.5 378.9, 130.3 380.6 C 138.1 381.3, 240.5 380.2, 242 379.3 C 242.6 378.9, 242.7 321.7, 242.1 321.3 C 241.9 321.2, 240.8 321.7, 239.7 322.5 M 328.7 334 C 327 335, 324.4 336.5, 322.9 337.2 C 321.5 338, 319.1 339.2, 317.8 340 C 316.4 340.7, 314 342, 312.5 342.8 C 311 343.7, 308.9 344.9, 307.9 345.5 L 306 346.6 306 362.7 C 306 374.6, 306.2 379, 306.6 379.4 C 307.3 380.1, 332.3 380.2, 333.5 379.5 C 334.1 379.1, 334.3 376, 334.4 357.1 C 334.4 345.1, 334.4 334.5, 334.2 333.6 C 333.9 331.4, 332.6 331.5, 328.7 334";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const TAU = Math.PI * 2;

// Repeatable random numbers, so every visit draws the same planet.
function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function addPause(box, setPaused) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pause";
  button.textContent = "Pause motion";
  let paused = false;
  button.addEventListener("click", () => {
    paused = !paused;
    button.textContent = paused ? "Play motion" : "Pause motion";
    setPaused(paused);
  });
  box.append(button);
}

// Runs draw(context, width, height, seconds) on a canvas that fills `box`.
function animate(box, draw, pauseIn) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  box.append(canvas);
  const context = canvas.getContext("2d");
  let width = 0, height = 0, visible = false, paused = still, frame = 0, last = 0, time = 4;

  const render = () => {
    context.clearRect(0, 0, width, height);
    draw(context, width, height, time);
  };
  const loop = (now) => {
    time += Math.min((now - last) / 1000, 0.05);
    last = now;
    render();
    frame = requestAnimationFrame(loop);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (visible && !paused && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  };
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 1.5);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    render();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(canvas);
  document.addEventListener("visibilitychange", update);
  if (!still) addPause(pauseIn, (value) => { paused = value; update(); });
}

// A stippled, cratered planet inside a tilted belt of rocks.
function planet(box) {
  const random = seeded(7);
  const craters = Array.from({ length: 26 }, () => {
    const z = random() * 2 - 1, a = random() * TAU, s = Math.sqrt(1 - z * z);
    return { x: Math.cos(a) * s, y: z, z: Math.sin(a) * s, size: 0.1 + random() * 0.26 };
  });
  const surface = Array.from({ length: 5200 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 5200, a = i * 2.399963, s = Math.sqrt(1 - y * y);
    const point = { x: Math.cos(a) * s, y, z: Math.sin(a) * s, shade: random() * 0.25 };
    for (const c of craters) {
      const d = Math.hypot(point.x - c.x, point.y - c.y, point.z - c.z) / c.size;
      if (d < 0.8) point.shade -= 0.45;
      else if (d < 1.05) point.shade += 0.4;
    }
    return point;
  });
  const rocks = Array.from({ length: 1500 }, () => {
    const radius = 1.45 + Math.pow(random(), 1.4) * 1.05;
    const big = random() > 0.93;
    return {
      radius, angle: random() * TAU, lift: (random() - 0.5) * 0.12,
      speed: 0.22 / Math.pow(radius, 1.5), // closer rocks orbit faster
      size: big ? 2.5 + random() * 5 : 0.6 + random() * 1.3,
      green: random() > 0.82, spin: random() * TAU,
      corners: big ? Array.from({ length: 7 }, () => 0.65 + random() * 0.45) : null,
    };
  });

  animate(box, (c, w, h, t) => {
    const wide = w > 960;
    const r = wide ? Math.min(h * 0.29, w * 0.155) : Math.min(w * 0.2, 105);
    const cx = wide ? w * 0.76 : w * 0.5;
    const cy = wide ? h * 0.5 : h - 165;
    const rock = (k) => {
      const a = k.angle + t * k.speed;
      const x = Math.cos(a) * k.radius, z = Math.sin(a) * k.radius;
      const px = cx + (x * 0.97 - z * 0.08) * r;
      const py = cy + (z * 0.3 + x * 0.24 + k.lift) * r;
      const lit = x > 0.15 && Math.abs(z) < 0.95 ? 0.35 : 1; // the planet's shadow
      c.globalAlpha = lit * (0.55 + 0.45 * ((z + 2.5) / 5));
      c.fillStyle = k.green ? GREEN : "#fff";
      if (!k.corners) return c.fillRect(px, py, k.size, k.size);
      c.beginPath();
      k.corners.forEach((corner, i) => {
        const b = k.spin + t * 0.3 + (i / 7) * TAU;
        c.lineTo(px + Math.cos(b) * corner * k.size, py + Math.sin(b) * corner * k.size);
      });
      c.fill();
    };
    const behind = (k) => Math.sin(k.angle + t * k.speed) < 0;

    rocks.filter(behind).forEach(rock);
    c.globalAlpha = 1;
    c.fillStyle = "#000";
    c.beginPath();
    c.arc(cx, cy, r, 0, TAU);
    c.fill();
    c.fillStyle = "#fff";
    const cos = Math.cos(t * 0.06), sin = Math.sin(t * 0.06);
    for (const p of surface) {
      const x = p.x * cos + p.z * sin, z = p.z * cos - p.x * sin;
      if (z < 0) continue;
      const light = -0.62 * x - 0.45 * p.y + 0.62 * z + p.shade;
      if (light < 0.06) continue;
      const size = Math.min(light, 1.1) * r * 0.017 + 0.3;
      c.globalAlpha = Math.min(1, 0.35 + light * 0.7);
      c.fillRect(cx + x * r, cy + p.y * r, size, size);
    }
    rocks.filter((k) => !behind(k)).forEach(rock);
    c.globalAlpha = 1;
  }, box.parentElement);
}

// A field of dots rolling to the horizon. The pointer lifts it, a click sends a ring.
function mesh(box) {
  const area = box.parentElement;
  const pointer = { x: 0, y: 0, lift: 0, on: 0 };
  const rings = [];
  const place = (event) => {
    const b = area.getBoundingClientRect();
    return { x: event.clientX - b.left, y: event.clientY - b.top };
  };
  area.addEventListener("pointermove", (event) => { Object.assign(pointer, place(event), { on: 1 }); });
  area.addEventListener("pointerleave", () => { pointer.on = 0; });
  let clock = 0;
  if (!still) area.addEventListener("pointerdown", (event) => {
    rings.push({ ...place(event), start: clock });
    if (rings.length > 4) rings.shift();
  });

  animate(box, (c, w, h, t) => {
    clock = t;
    pointer.lift += (pointer.on - pointer.lift) * 0.06;
    const horizon = h * 0.3;
    for (let row = 0; row < 46; row++) {
      const depth = 1 + (45 - row) * 0.13;
      const base = horizon + ((h - horizon) * 1.12) / depth;
      const gap = Math.max(w / 34, 24) / depth * 1.6;
      const count = Math.ceil(w / gap / 2) + 1;
      const step = row < 14 ? 2 : 1; // fewer dots where they would merge
      for (let i = -count; i <= count; i += step) {
        const x = w / 2 + i * gap;
        let y = Math.sin(i * 0.33 + t * 0.7 + row * 0.12) * 13 + Math.sin(row * 0.42 - t * 1.1) * 15;
        const d = Math.hypot(x - pointer.x, (base - pointer.y) * 1.8);
        y += pointer.lift * 70 * Math.exp(-(d * d) / 26000);
        for (const ring of rings) {
          const age = t - ring.start;
          const off = Math.hypot(x - ring.x, (base - ring.y) * 1.8) - age * 330;
          if (age < 3) y += 34 * (1 - age / 3) * Math.exp(-(off * off) / 1800);
        }
        const size = 3.6 / depth + 0.5;
        const high = y > 17;
        c.globalAlpha = Math.min(1, 1.35 / depth + 0.12);
        c.fillStyle = high ? GREEN : "#fff";
        c.fillRect(x, base - y * (1.5 / depth), size, size);
      }
    }
    c.globalAlpha = 1;
  }, area);
}

// Lightning that runs around the logo's outline, with sparks jumping off it.
function electric(box) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const shapes = LOGO.split(/(?=M)/).filter((d) => d.trim()).map((d) => {
    path.setAttribute("d", d);
    const length = path.getTotalLength();
    const count = Math.max(12, Math.round(length / 9));
    return Array.from({ length: count }, (_, i) => path.getPointAtLength((i / count) * length));
  });
  const wobble = (i, t) => Math.sin(i * 1.7 + t * 9) + Math.sin(i * 0.61 - t * 13) + Math.sin(i * 3.1 + t * 21) * 0.6;
  let sparks = [], next = 0;

  animate(box, (c, w, h, t) => {
    const scale = w / 1.3 / 420;
    const map = (p) => [(p.x - 40) * scale + (w * 0.15) / 1.3, (p.y - 130) * scale + (h * 0.15) / 1.3];
    c.lineJoin = "round";
    c.strokeStyle = GREEN;
    c.shadowColor = GREEN;
    c.shadowBlur = 22;
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? "#f4ffd0" : GREEN;
      c.lineWidth = pass ? 1.4 : 3.5;
      c.globalAlpha = pass ? 1 : 0.75;
      c.beginPath();
      shapes.forEach((points, s) => {
        points.forEach((p, i) => {
          const [x, y] = map(p);
          const j = pass ? 1.6 : 0.9;
          const px = x + wobble(i + s * 9 + pass * 5, t) * j, py = y + wobble(i + 40 + pass * 5, t) * j;
          if (i) c.lineTo(px, py); else c.moveTo(px, py);
        });
        c.closePath();
      });
      c.stroke();
    }
    if (t > next) {
      next = t + 0.12 + Math.random() * 0.5;
      const points = shapes[Math.floor(Math.random() * shapes.length)];
      let [x, y] = map(points[Math.floor(Math.random() * points.length)]);
      const angle = Math.atan2(y - h / 2, x - w / 2);
      const line = [[x, y]];
      for (let i = 0; i < 7; i++) {
        const a = angle + (Math.random() - 0.5) * 1.8;
        x += Math.cos(a) * w * 0.018;
        y += Math.sin(a) * w * 0.018;
        line.push([x, y]);
      }
      sparks.push({ line, end: t + 0.18 });
    }
    sparks = sparks.filter((s) => s.end > t);
    c.strokeStyle = "#fff";
    c.lineWidth = 1.5;
    for (const spark of sparks) {
      c.globalAlpha = (spark.end - t) / 0.18;
      c.beginPath();
      spark.line.forEach(([x, y]) => c.lineTo(x, y));
      c.stroke();
    }
    c.globalAlpha = 1;
    c.shadowBlur = 0;
  }, box.closest(".closing").parentElement);
}

// Home: a ring of service names hanging from cables, seen from below.
function ring(box) {
  const words = "SEO    Google Ads    Branding    WhatsApp    Websites    AI search    Social media    Apps    CRM    Meta Ads    ";
  const area = box.parentElement;
  let push = 0, lean = 0;
  if (!still) area.addEventListener("pointermove", (event) => { push = (event.clientX / innerWidth - 0.5) * 0.1; });

  animate(box, (c, w, h, t) => {
    const small = w < 640;
    const rx = small ? w * 0.42 : Math.min(w * 0.3, 430);
    const ry = rx * 0.2;
    const band = rx * (small ? 0.36 : 0.3);
    const top = h - band - ry - 40;
    lean += (push - lean) * 0.04;
    c.save();
    c.translate(w / 2, -160);
    c.rotate(lean + Math.sin(t * 0.7) * 0.012);
    c.translate(0, 160 + top);

    const cable = (angle) => {
      c.beginPath();
      c.moveTo(0, -top - 160);
      c.lineTo(Math.cos(angle) * rx, -Math.sin(angle) * ry);
      c.stroke();
    };
    const oval = (y, from, to, back) => c.ellipse(0, y, rx, ry, 0, from, to, back);

    c.lineWidth = 3;
    c.strokeStyle = "#5d6652";
    [Math.PI * 1.25, Math.PI * 1.75].forEach(cable);

    // Inside of the ring, seen through the opening underneath.
    c.beginPath();
    oval(band, 0, TAU);
    c.fillStyle = "#1b2604";
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = "#43590f";
    c.lineWidth = 2;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU + t * 0.12;
      if (Math.sin(a) < 0) continue;
      c.beginPath();
      c.moveTo(Math.cos(a) * rx, band + Math.sin(a) * ry);
      c.lineTo(Math.cos(a) * rx, Math.sin(a) * ry);
      c.stroke();
    }
    c.restore();
    c.beginPath();
    oval(band, 0, TAU);
    c.strokeStyle = "#87ad0c";
    c.lineWidth = rx * 0.022;
    c.stroke();

    // Outside of the ring, facing the visitor.
    c.beginPath();
    oval(0, Math.PI, TAU);
    oval(band, 0, Math.PI, true);
    c.closePath();
    const shade = c.createLinearGradient(-rx, 0, rx, 0);
    shade.addColorStop(0, "#6f9100");
    shade.addColorStop(0.22, GREEN);
    shade.addColorStop(0.75, GREEN);
    shade.addColorStop(1, "#6f9100");
    c.fillStyle = shade;
    c.fill();

    // Letters wrapped around it, one at a time.
    const size = band * 0.66;
    c.font = `800 ${size}px "Sofia Sans Extra Condensed", "Arial Narrow", sans-serif`;
    c.fillStyle = "#000";
    c.textAlign = "center";
    c.textBaseline = "middle";
    let place = 0;
    const letters = [...words].map((letter) => {
      const width = c.measureText(letter).width;
      place += width;
      return { letter, at: place - width / 2 };
    });
    const fit = TAU / place; // the text goes around exactly once
    const stretch = Math.min(1.25, fit * rx);
    for (const { letter, at } of letters) {
      const a = ((at * fit - t * 0.12) % TAU + TAU) % TAU; // 0 is the left edge
      if (a > Math.PI || letter === " ") continue;
      const turn = Math.sin(a);
      c.save();
      c.transform(turn * stretch, (-Math.cos(a) * ry) / rx, 0, 1, -Math.cos(a) * rx, -turn * ry + band / 2);
      c.fillText(letter, 0, 0);
      c.restore();
    }

    c.strokeStyle = "#c3c9bb";
    c.lineWidth = 3;
    [Math.PI * 0.2, Math.PI * 0.8].forEach((angle) => {
      cable(angle);
      c.fillStyle = "#c3c9bb";
      c.beginPath();
      c.arc(Math.cos(angle) * rx, -Math.sin(angle) * ry + 6, 7, 0, TAU);
      c.fill();
    });
    c.restore();
  }, area);
  document.fonts.load('800 40px "Sofia Sans Extra Condensed"');
}

// Websites and apps: a slow jellyfish among floating blocks.
function jelly(box) {
  const random = seeded(11);
  const blocks = Array.from({ length: 26 }, () => ({ x: random(), y: random(), size: 3 + random() * 9, speed: 0.006 + random() * 0.014, spin: random() * TAU }));
  animate(box, (c, w, h, t) => {
    const wide = w > 960;
    const beat = Math.sin(t * 1.5);
    const r = (wide ? Math.min(h * 0.25, w * 0.14) : 74) * (1 + beat * 0.045);
    const x = (wide ? w * 0.77 : w * 0.5) + Math.sin(t * 0.4) * r * 0.12;
    const y = (wide ? h * 0.4 : h - 200) - beat * r * 0.08;
    c.fillStyle = "#000";
    for (const b of blocks) {
      c.save();
      c.translate((wide ? 0.5 + b.x * 0.5 : b.x) * w, (((b.y - t * b.speed) % 1) + 1) % 1 * (wide ? h : 330) + (wide ? 0 : h - 330));
      c.rotate(b.spin + t * 0.3);
      c.fillRect(-b.size / 2, -b.size / 2, b.size, b.size);
      c.restore();
    }
    c.lineCap = "round";
    const strand = (start, length, sway, thick, color) => {
      c.strokeStyle = color;
      for (let i = 0; i < 26; i++) {
        const f = i / 26;
        const px = (g) => x + start * r * (1 - g * 0.35) + Math.sin(g * 7 - t * 1.7 + start * 5) * sway * r * g;
        const py = (g) => y + r * 0.12 + g * length * r;
        c.lineWidth = thick * (1 - f * 0.85);
        c.beginPath();
        c.moveTo(px(f), py(f));
        c.lineTo(px(f + 1 / 26), py(f + 1 / 26));
        c.stroke();
      }
    };
    for (let i = 0; i < 15; i++) strand(-0.92 + (i / 14) * 1.84, 1.5 + ((i * 7) % 5) * 0.16, 0.13, 2.5, "#000");
    [-0.3, -0.1, 0.12, 0.3].forEach((s, i) => strand(s, 1.35 + (i % 2) * 0.25, 0.2, r * 0.13, i % 2 ? "#fff" : "#000"));

    // The bell, with a scalloped lower edge.
    c.beginPath();
    c.moveTo(x - r, y + r * 0.1);
    c.bezierCurveTo(x - r * 1.05, y - r * 0.75, x - r * 0.5, y - r * 1.02, x, y - r * 1.02);
    c.bezierCurveTo(x + r * 0.5, y - r * 1.02, x + r * 1.05, y - r * 0.75, x + r, y + r * 0.1);
    for (let i = 0; i < 8; i++) {
      const from = x + r - (i / 8) * 2 * r;
      c.quadraticCurveTo(from - r / 8, y + r * (0.3 + beat * 0.04), from - r / 4, y + r * 0.1);
    }
    c.fillStyle = "#000";
    c.fill();
    c.strokeStyle = GREEN;
    c.lineWidth = 2;
    for (let i = 1; i < 8; i++) {
      const edge = (i / 8) * 2 - 1;
      c.beginPath();
      c.moveTo(x + edge * r * 0.96, y + r * 0.08);
      c.quadraticCurveTo(x + edge * r * 0.98, y - r * 0.62, x + edge * r * 0.14, y - r * 0.9);
      c.stroke();
    }
  }, box.parentElement);
}

// The edge light is drawn in CSS. This only adds the pause button.
function edges(box) {
  if (!still) addPause(box.parentElement, (paused) => box.classList.toggle("paused", paused));
}

const kinds = { ring, planet, mesh, jelly, edges, electric };
const start = () => document.querySelectorAll("[data-fx]").forEach((box) => kinds[box.dataset.fx](box));
if (document.readyState === "complete") start(); else addEventListener("load", start);
