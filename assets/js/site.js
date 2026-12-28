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

// Scenes load after the page, and only on the pages that use them.
const addScenes = () => {
  for (const box of document.querySelectorAll("[data-scene]")) {
    import(new URL(box.dataset.file, import.meta.url).href)
      .then((scene) => scene[box.dataset.scene]?.(box))
      .catch((error) => console.warn("Scene not shown:", error.message));
  }
};
if (document.readyState === "complete") addScenes(); else addEventListener("load", addScenes);

// Branding page: the light is drawn in CSS and paused here.
const light = document.querySelector(".light");
if (light && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "pause";
  button.textContent = "Pause motion";
  button.addEventListener("click", () => {
    button.textContent = light.classList.toggle("paused") ? "Play motion" : "Pause motion";
  });
  light.parentElement.append(button);
}

// Analytics page: scrub the ribbon to read a day and compare it with the one before.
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
    svg.innerHTML = `<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c4ff00" stop-opacity=".38"/><stop offset="1" stop-color="#c4ff00" stop-opacity="0"/></linearGradient></defs>
      ${[0, 0.5, 1].map((k) => `<path d="M0,${h * k}H${w}" stroke="#4b5b50" stroke-dasharray="2 4"/>`).join("")}
      <path d="${line(at)}" fill="none" stroke="#65756a" stroke-width="2"/>
      <path d="${line(at.slice(0, now + 1))}L${x},${h}L0,${h}Z" fill="url(#fade)"/>
      <path d="${line(at.slice(0, now + 1))}" fill="none" stroke="#c4ff00" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M${x},${y}V${h}" stroke="#c4ff00" stroke-width="1.5"/>
      <circle cx="${x}" cy="${y}" r="6.5" fill="#c4ff00" stroke="#0a130d" stroke-width="3"/>`;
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
