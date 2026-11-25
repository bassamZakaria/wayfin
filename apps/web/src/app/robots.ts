import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  const open = process.env.WAYFIN_NOINDEX === "0";
  return {
    rules: open ? { userAgent: "*", allow: "/", disallow: ["/api/", "/*/book/", "/*/trips", "/*/profile"] } : { userAgent: "*", disallow: "/" },
    sitemap: `${base}/sitemap.xml`,
  };
}
