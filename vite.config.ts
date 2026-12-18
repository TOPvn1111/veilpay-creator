import { defineConfig } from "vite";

// Relative base so the build works on GitHub Pages project sites
// (https://<user>.github.io/<repo>/) without extra configuration.
export default defineConfig({ base: "./" });
