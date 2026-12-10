import type { MetadataRoute } from "next";

// TODO: set your real domain once the site is deployed.
const SITE = "https://example.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, alternates: { languages: { en: SITE, ur: `${SITE}/ur` } } },
    { url: `${SITE}/ur`, alternates: { languages: { en: SITE, ur: `${SITE}/ur` } } },
  ];
}
