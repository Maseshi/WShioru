import { resolve } from "node:path";
import { defineConfig } from "vite";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";
import react from "@vitejs/plugin-react-swc";
import sitemap from "vite-plugin-sitemap";
import tailwindcss from "@tailwindcss/vite";

const outDir = "firebase/dist";

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    outDir,
  },
  plugins: [
    react(),
    sitemap({
      outDir,
      hostname: "https://shiorus.web.app/",
      dynamicRoutes: [
        "/home",
        "/terms-of-use",
        "/privacy-policy",
        "/cookie-policy",
      ],
      exclude: ["/dashboard", "/dashboard/*"],
      readable: true,
    }),
    tailwindcss(),
    ViteImageOptimizer(),
  ],
  resolve: {
    alias: [{ find: "@", replacement: resolve(__dirname, "source") }],
  },
});
