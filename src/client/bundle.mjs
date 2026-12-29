// Bundles the animations into assets/js. Only needed after changing a file in src/client.
// Run: cd src/client && npm install && npm run build, then node src/build.mjs
import { readdirSync, rmSync } from "node:fs";
import { build } from "esbuild";

// Old shared files have a different name each time, so clear them first.
for (const file of readdirSync("../../assets/js")) if (file.startsWith("shared-")) rmSync(`../../assets/js/${file}`);

await build({
  entryPoints: { electric: "electric.jsx", ring: "ring.js", planet: "planet.js", jelly: "jelly.js", mesh: "mesh.js", spray: "spray.js" },
  outdir: "../../assets/js", bundle: true, minify: true, splitting: true, format: "esm", target: "es2021",
  chunkNames: "shared-[hash]", legalComments: "linked",
  jsx: "automatic", jsxImportSource: "preact", alias: { react: "preact/compat" },
});

// The post editor is separate, so that visitors never download it.
await build({ entryPoints: ["admin.js"], outdir: "../../assets/js", bundle: true, minify: true, format: "esm", target: "es2021", legalComments: "none" });
