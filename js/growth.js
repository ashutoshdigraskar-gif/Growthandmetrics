// Works out combined revenue growth from the three sliders and moves the mark.
// Revenue = visitors x share who buy x average order, so the gains multiply.
const form = document.getElementById("levers");
const inputs = [...form.querySelectorAll("input")];
const result = document.getElementById("result");
const mark = document.getElementById("mark");
const markLabel = document.getElementById("mark-label");

function update() {
  const gains = inputs.map((input) => Number(input.value));
  const added = gains.reduce((sum, gain) => sum + gain, 0);
  const growth = (gains.reduce((total, gain) => total * (1 + gain / 100), 1) - 1) * 100;
  const rounded = Math.round(growth);

  inputs.forEach((input, i) => {
    form.querySelector(`output[for="${input.id}"]`).textContent = `+${gains[i]}%`;
    input.setAttribute("aria-valuetext", `${gains[i]} percent more`);
  });
  mark.style.setProperty("--at", growth);
  markLabel.textContent = `+${rounded}%`;

  if (rounded === 0) {
    result.textContent = "Nothing has changed yet. Move a slider to see its effect on revenue.";
  } else if (rounded > added) {
    result.textContent = `Together, revenue grows ${rounded}%. Added up, the gains come to ${added}%. The rest is there because they multiply.`;
  } else if (gains.filter((gain) => gain > 0).length > 1) {
    result.textContent = `Together, revenue grows ${rounded}%. Larger gains multiply more, so try moving a slider further.`;
  } else {
    result.textContent = `Revenue grows ${rounded}%. Improve a second number and the gains start to multiply.`;
  }
}

form.addEventListener("input", update);
form.addEventListener("submit", (event) => event.preventDefault());
update(); // browsers can restore old slider positions on reload
