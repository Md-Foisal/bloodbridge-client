import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// public pages are open to search engines; the account area and private pages are not
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/api/", "/funding", "/complete-profile", "/donation-requests/", "/r/", "/offline"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
