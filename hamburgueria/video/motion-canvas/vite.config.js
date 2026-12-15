import { defineConfig } from "vite";
import mcPlugin from "@motion-canvas/vite-plugin";

const motionCanvas = mcPlugin.default ?? mcPlugin;

// `npx vite build` gera dist/project.js + dist/player.js compartilhando o mesmo @motion-canvas/core.
// O site carrega os dois e usa <motion-canvas-player src="./mc/project.js">.
export default defineConfig({
  base: "./",
  plugins: [motionCanvas({ project: "./src/project.ts" })],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: { player: "./src/player.ts" },
      output: { entryFileNames: "[name].js", chunkFileNames: "chunks/[name].js" },
    },
  },
});
