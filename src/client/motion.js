// One switch for all movement. The button is added by assets/js/site.js.
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isStill = () => document.documentElement.classList.contains("still");
export const onMotion = (change) => addEventListener("motionchange", () => change(isStill()));
