// Header menu, chart and contact form. Moving backgrounds live in motion.js.
const menu = document.querySelector(".menu");
document.addEventListener("click", (event) => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});

// Scrub the line to read each week and compare it with the week before.
for (const chart of document.querySelectorAll(".chart")) {
  const data = chart.dataset.values.split(",").map(Number);
  const svg = chart.querySelector("svg");
  const slider = chart.querySelector("input");
  const value = chart.querySelector(".value b");
  const change = chart.querySelector(".value span");
  const max = Math.max(...data) * 1.1;

  const draw = () => {
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    const x = (i) => (i / (data.length - 1)) * width;
    const y = (v) => height - (v / max) * height;
    const now = Number(slider.value);
    const points = data.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    svg.innerHTML = `
      <path d="M0,${height} L${points.slice(0, now + 1).join(" L")} L${x(now)},${height} Z" fill="#c4ff00" opacity=".18"/>
      <path d="M0,${height} H${width}" stroke="#666"/>
      <polyline points="${points.join(" ")}" fill="none" stroke="#c4ff00" stroke-width="2" stroke-linejoin="round" opacity=".45"/>
      <polyline points="${points.slice(0, now + 1).join(" ")}" fill="none" stroke="#c4ff00" stroke-width="3" stroke-linejoin="round"/>
      <path d="M${x(now)},0 V${height}" stroke="#fff"/>
      <circle cx="${x(now)}" cy="${y(data[now])}" r="6" fill="#c4ff00" stroke="#000" stroke-width="2"/>`;
    const diff = now ? data[now] - data[now - 1] : 0;
    const words = !now ? "first week" : diff === 0 ? "same as the week before" : `${Math.abs(diff)} ${diff > 0 ? "more" : "fewer"} than the week before`;
    value.textContent = data[now];
    change.textContent = `enquiries in week ${now + 1}, ${words}`;
    slider.setAttribute("aria-valuetext", `Week ${now + 1}: ${data[now]} enquiries, ${words}`);
  };
  slider.addEventListener("input", draw);
  slider.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const box = slider.getBoundingClientRect();
    slider.value = Math.round(((event.clientX - box.left) / box.width) * (data.length - 1));
    draw();
  });
  new ResizeObserver(draw).observe(svg);
}

// The site has no server, so the form opens WhatsApp or the visitor's email app
// with the message filled in. Set the destination in src/site.mjs.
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
