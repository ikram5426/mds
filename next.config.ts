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
  // English is served at "/" and "/meat" (internally the /en pages); /en/... redirects back.
  async redirects() {
    return [
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/meat", destination: "/meat", permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: "/", destination: "/en" },
      { source: "/meat", destination: "/en/meat" },
    ];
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
