// Menu, chart, contact form, and loading of the moving scenes.
const menu = document.querySelector(".menu");
document.addEventListener("click", (event) => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !menu.open) return;
  menu.open = false;
  menu.querySelector("summary").focus();
});

// Scenes load after the page, each when the visitor comes near it.
const addScenes = () => {
  const near = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      near.unobserve(target);
      import(new URL(target.dataset.file, import.meta.url).href)
        .then((scene) => scene[target.dataset.scene](target))
        .catch((error) => console.warn("Scene not shown:", error.message));
    }
  }, { rootMargin: "700px" });
  document.querySelectorAll("[data-scene]").forEach((box) => near.observe(box));
};
if (document.readyState === "complete") addScenes(); else addEventListener("load", addScenes);

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const make = (tag, cls, html = "") => {
  const element = document.createElement(tag);
  element.className = cls;
  element.innerHTML = html;
  document.body.append(element);
  return element;
};

// One switch for all movement, bottom left.
if (!reduced) {
  const motion = make("button", "motion", "<i></i><i></i><i></i> <span>Pause motion</span>");
  motion.type = "button";
  // On small and touch screens it sits in the menu, so that it never covers the text.
  const compact = matchMedia("(hover: none), (max-width: 60rem)");
  const place = () => (compact.matches ? document.querySelector(".menu-panel") : document.body).append(motion);
  compact.addEventListener("change", place);
  place();
  motion.addEventListener("click", () => {
    const still = document.documentElement.classList.toggle("still");
    motion.lastElementChild.textContent = still ? "Play motion" : "Pause motion";
    dispatchEvent(new Event("motionchange"));
  });
}

// Round button, bottom right: fills as you read and takes you back to the top.
const up = make("a", "up", '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" pathLength="1"/><path d="M24 32V16M17 23l7-7 7 7"/></svg>');
up.href = "#top";
up.setAttribute("aria-label", "Back to top");
const header = document.querySelector(".site-header");
let last = scrollY;
const onScroll = () => {
  if (Math.abs(scrollY - last) > 6) {
    up.classList.toggle("back", scrollY < last);
    last = scrollY;
  }
  const length = document.documentElement.scrollHeight - innerHeight;
  up.style.setProperty("--read", length > 0 ? scrollY / length : 0);
  up.classList.toggle("on", scrollY > 500);
  header.classList.toggle("moved", scrollY > 40);
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Cursor: a dot and a trailing ring that opens into a label over larger targets.
if (!reduced && matchMedia("(pointer: fine)").matches) {
  const ring = make("div", "cursor", "<span></span>");
  ring.setAttribute("aria-hidden", "true");
  const label = ring.firstElementChild;
  let x = 0, y = 0, rx = 0, ry = 0, frame = 0;
  const follow = () => {
    rx += (x - rx) * 0.2;
    ry += (y - ry) * 0.2;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    frame = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(follow) : 0;
  };
  addEventListener("pointermove", (event) => {
    ({ clientX: x, clientY: y } = event);
    if (!ring.classList.contains("on")) { rx = x; ry = y; ring.classList.add("on"); }
    const target = event.target.closest?.("[data-cursor], a, button, summary, input, select, textarea");
    const text = target?.dataset.cursor;
    if (text) label.textContent = text;
    ring.classList.toggle("wide", Boolean(text));
    ring.classList.toggle("over", Boolean(target) && !text);
    frame ||= requestAnimationFrame(follow);
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("on"));

  // Buttons lean towards the pointer, and example cards tilt with it.
  for (const button of document.querySelectorAll(".button, .up")) {
    button.addEventListener("pointermove", (event) => {
      const r = button.getBoundingClientRect();
      button.style.translate = `${(event.clientX - r.left - r.width / 2) * 0.18}px ${(event.clientY - r.top - r.height / 2) * 0.28}px`;
    });
    button.addEventListener("pointerleave", () => { button.style.translate = ""; });
  }
  for (const box of document.querySelectorAll(".head.with-example, .panel")) {
    box.addEventListener("pointermove", (event) => {
      const r = box.getBoundingClientRect();
      box.style.setProperty("--tx", ((event.clientX - r.left) / r.width - 0.5).toFixed(3));
      box.style.setProperty("--ty", ((event.clientY - r.top) / r.height - 0.5).toFixed(3));
    }, { passive: true });
  }
}

// Services: pointing at a name brings its example to the front.
for (const name of document.querySelectorAll("[data-show]")) {
  const show = () => {
    for (const card of name.closest(".panel").querySelectorAll(".example")) card.classList.toggle("on", card.dataset.example === name.dataset.show);
  };
  name.addEventListener("pointerenter", show);
  name.addEventListener("focus", show);
}

// Chart: scrub the ribbon to read a day and compare it with the one before.
const ribbon = document.querySelector(".ribbon");
if (ribbon) {
  const data = ribbon.dataset.values.split(",").map(Number);
  const svg = ribbon.querySelector("svg");
  const slider = ribbon.querySelector("input");
  const digits = ribbon.querySelector(".digits");
  const delta = ribbon.querySelector(".delta");
  const pill = ribbon.querySelector(".pill");
  const top = Number(ribbon.dataset.top);

  const draw = () => {
    const w = svg.clientWidth, h = svg.clientHeight, now = Number(slider.value);
    const at = data.map((v, i) => [(i / (data.length - 1)) * w, h - (v / top) * h]);
    const line = (points) => points.reduce((d, [x, y], i) => {
      if (!i) return `M${x},${y}`;
      const [px, py] = points[i - 1], mid = (px + x) / 2;
      return `${d}C${mid},${py} ${mid},${y} ${x},${y}`;
    }, "");
    const [x, y] = at[now];
    svg.innerHTML = `<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c4ff00" stop-opacity=".34"/><stop offset="1" stop-color="#c4ff00" stop-opacity="0"/></linearGradient></defs>
      ${[0, 0.5, 1].map((k) => `<path d="M0,${h * k}H${w}" stroke="#444" stroke-dasharray="2 4"/>`).join("")}
      <path d="${line(at)}" fill="none" stroke="#777" stroke-width="2"/>
      <path d="${line(at.slice(0, now + 1))}L${x},${h}L0,${h}Z" fill="url(#fade)"/>
      <path d="${line(at.slice(0, now + 1))}" fill="none" stroke="#c4ff00" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M${x},${y}V${h}" stroke="#c4ff00" stroke-width="1.5"/>
      <circle cx="${x}" cy="${y}" r="6.5" fill="#c4ff00" stroke="#0a0a0a" stroke-width="3"/>`;
    const text = String(data[now]).padStart(3, " ");
    [...digits.children].forEach((d, i) => {
      if (d.textContent === text[i]) return;
      d.textContent = text[i];
      d.classList.remove("roll");
      void d.offsetWidth; // restart the roll
      d.classList.add("roll");
    });
    const change = now ? ((data[now] - data[now - 1]) / data[now - 1]) * 100 : 0;
    delta.textContent = now ? `${change < 0 ? "Down" : "Up"} ${Math.abs(change).toFixed(1)}% on the day before` : "First day";
    pill.textContent = `Day ${now + 1}`;
    // The day labels at the ends step aside when the pill reaches them.
    pill.parentElement.children[0].style.visibility = x < 95 ? "hidden" : "";
    pill.parentElement.children[1].style.visibility = w - x < 95 ? "hidden" : "";
    pill.style.left = `clamp(1.75rem, ${(x / w) * 100}%, 100% - 1.75rem)`;
    slider.setAttribute("aria-valuetext", `Day ${now + 1}: ${data[now]} visits. ${delta.textContent}`);
  };
  slider.addEventListener("input", draw);
  slider.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const r = slider.getBoundingClientRect();
    slider.value = Math.round(((event.clientX - r.left) / r.width) * (data.length - 1));
    draw();
  });
  new ResizeObserver(draw).observe(svg);
}

// There is no server behind the site, so the form opens WhatsApp or the visitor's
// email app with the message filled in. Set where it goes in src/site.mjs.
const form = document.querySelector("form[data-contact]");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const text = `Name: ${data.get("name")}\nReply to: ${data.get("reply")}\nService: ${data.get("service")}\n\n${data.get("message")}`;
  const { whatsapp, email } = form.dataset;
  const status = form.querySelector("[role=status]");
  if (whatsapp) {
    location.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
    status.textContent = "Opening WhatsApp. Press send there to finish.";
  } else if (email) {
    location.href = `mailto:${email}?subject=${encodeURIComponent("Website enquiry")}&body=${encodeURIComponent(text)}`;
    status.textContent = "Opening your email app. Press send there to finish.";
  } else {
    status.textContent = "This form is not connected yet, so nothing was sent.";
  }
});
