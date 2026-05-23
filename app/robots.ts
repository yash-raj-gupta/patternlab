import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/notes", "/patterns", "/u"],
        disallow: [
          "/api/",
          "/admin/",
          "/dashboard/",
          "/problems/",
          "/attempts/",
          "/settings/",
          "/sign-in/",
          "/sign-up/",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
