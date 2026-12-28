// The electric animation around the G&M mark in the header.
// ElectricLogo is from React Bits (reactbits.dev), see ElectricLogo.LICENSE.md.
import { render } from "preact/compat";
import ElectricLogo from "./ElectricLogo.tsx";

const box = document.querySelector(".electric");
if (box && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  render(
    <ElectricLogo src={box.dataset.src} color="#c4ff00" glowColor="#7fc400" scale={0.7} thickness={0.5} strands={2}
      bend={0.9} crackle={1} glow={0.3} arcs={1.4} intensity={0.55} speed={1.6} cursorRadius={50} />,
    box,
  );
}
