<<<<<<< HEAD
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const root = path.dirname(fileURLToPath(import.meta.url));

// viteSingleFile gives the IT team one self-contained dist/index.html to host or share.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  // Inline config keeps this project independent of any parent postcss.config (Tailwind v3).
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: { "@": path.resolve(root, "src") },
  },
=======
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
>>>>>>> 2f807b57734063dc7dd9919114fb0de16584a9f6
});
