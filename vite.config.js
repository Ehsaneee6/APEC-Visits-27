import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const root = path.dirname(fileURLToPath(import.meta.url));

// viteSingleFile gives the IT team one self-contained dist/index.html to host or share.
export default defineConfig({
  base: "/visits27/",
  // vite-plugin-singlefile defaults base to "./". Override it so BASE_URL
  // matches BrowserRouter's /visits27 basename in production builds.
  plugins: [react(), tailwindcss(), viteSingleFile({ overrideConfig: { base: "/visits27/" } })],
  // Inline config keeps this project independent of any parent postcss.config (Tailwind v3).
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: { "@": path.resolve(root, "src") },
  },
});
