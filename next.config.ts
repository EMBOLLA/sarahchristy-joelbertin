import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Fonts, PDF templates and ticket faces are read from disk at runtime (process.cwd()/assets):
  // make sure the serverless bundles ship them.
  outputFileTracingIncludes: {
    "/api/tickets/\\[code\\]/pdf": ["./assets/fonts/*.ttf", "./assets/tickets/*"],
    "/\\[lang\\]/opengraph-image": ["./assets/fonts/*.ttf"],
  },
  turbopack: {
    rules: {
      // Tailwind only on the global sheet: matching "*.css" would also catch *.module.css
      // and strip their local scoping (classes resolve to undefined).
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
