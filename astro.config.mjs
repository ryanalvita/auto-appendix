// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { SITE } from "./src/config/site.ts";

// https://astro.build/config
export default defineConfig({
  site: SITE.url,
  integrations: [sitemap()],
  vite: {
    // Cast: vitest ships its own copy of vite, so the plugin types would not match otherwise.
    plugins: [/** @type {any} */ (tailwindcss())],
  },
});
