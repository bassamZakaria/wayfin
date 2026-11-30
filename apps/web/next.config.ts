import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:4100";

const config: NextConfig = {
  transpilePackages: ["@wayfin/api", "@wayfin/auth", "@wayfin/core", "@wayfin/i18n", "@wayfin/seed", "@wayfin/types", "@wayfin/ui"],
  turbopack: { resolveAlias: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? {} : { "@/lib/firebase": "./src/lib/firebase.off.ts" } },
  images: { remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }, { protocol: "https", hostname: "fastly.picsum.photos" }] },
  async rewrites() {
    return { beforeFiles: [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }], afterFiles: [], fallback: [] };
  },
  async headers() {
    const security = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
    ];
    const robots = process.env.WAYFIN_NOINDEX === "0" ? [] : [{ key: "X-Robots-Tag", value: "noindex" }];
    return [{ source: "/:path*", headers: [...security, ...robots] }];
  },
};

export default withNextIntl(config);
