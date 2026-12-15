import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" para funcionar em qualquer subpasta (artifact, Vercel, GitHub Pages)
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { outDir: "dist", assetsDir: "assets", chunkSizeWarningLimit: 2000 },
});
