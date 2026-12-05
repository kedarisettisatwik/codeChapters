import { defineConfig } from "vite";

// Relative asset paths, so the build works at a domain root and under /codeChapters/ on GitHub Pages.
export default defineConfig({ base: "./" });
