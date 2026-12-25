import type { MetadataRoute } from "next";

const BASE_URL = "https://kilimo-ai.norzah.dev";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/admin",
        "/auth/",
        "/dashboard",
        "/assistant",
        "/crops",
        "/learn",
        "/market",
        "/profile",
        "/qr",
        "/forgot-password",
        "/reset-password",
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
