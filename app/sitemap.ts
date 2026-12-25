import type { MetadataRoute } from "next";

const BASE_URL = "https://kilimo-ai.norzah.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: BASE_URL, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${BASE_URL}/login`, lastModified, changeFrequency: "yearly", priority: 0.5 },
    { url: `${BASE_URL}/register`, lastModified, changeFrequency: "yearly", priority: 0.6 },
  ];
}
