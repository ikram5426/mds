import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Admin photo uploads (shrunk in the browser first, but allow some headroom).
    serverActions: { bodySizeLimit: "4mb" },
  },
  cacheComponents: true,
  images: {
    // Animal photos uploaded from the admin page are served from /media/<random>.jpg
    localPatterns: [{ pathname: "/media/**", search: "" }],
    // AVIF is about 20% smaller than WebP; browsers that can't show it get WebP.
    formats: ["image/avif", "image/webp"],
  },
  // English is served at "/" (internally the /en page); /en redirects back to "/".
  async redirects() {
    return [{ source: "/en", destination: "/", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/", destination: "/en" }];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
