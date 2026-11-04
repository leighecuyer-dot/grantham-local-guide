import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { componentTagger } from "lovable-tagger";

// Regenerates dist/sitemap.xml from the live business list at build time.
// If the backend can't be reached, the committed public/sitemap.xml is kept.
const sitemapPlugin = (): Plugin => ({
  name: "discover-local-sitemap",
  apply: "build",
  async closeBundle() {
    try {
      // @ts-expect-error plain JS module
      const { buildSitemap } = await import("./scripts/sitemap.mjs");
      const xml = await buildSitemap(__dirname);
      fs.writeFileSync(path.resolve(__dirname, "dist/sitemap.xml"), xml);
    } catch (e) {
      console.warn("[sitemap] kept static public/sitemap.xml:", (e as Error).message);
    }
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger(), sitemapPlugin()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
