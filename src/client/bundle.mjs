// Bundles the animations into assets/js. Only needed after changing a file in src/client.
// Run: cd src/client && npm install && npm run build, then node src/build.mjs
import { build } from "esbuild";

await build({
  entryPoints: { electric: "electric.jsx", ring: "ring.js", planet: "planet.js", jelly: "jelly.js", mesh: "mesh.js" },
  outdir: "../../assets/js", bundle: true, minify: true, splitting: true, format: "esm", target: "es2021",
  chunkNames: "shared-[hash]", legalComments: "linked",
  jsx: "automatic", jsxImportSource: "preact", alias: { react: "preact/compat" },
});
