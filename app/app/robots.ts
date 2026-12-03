import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://web-code-playground.yogalab.my.id").replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Area aplikasi & API tidak perlu diindeks mesin pencari
      disallow: ["/dashboard", "/admin", "/editor/", "/api/"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
