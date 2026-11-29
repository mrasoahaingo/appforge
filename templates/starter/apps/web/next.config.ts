import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `@__APP_SLUG__/core` ships as TypeScript source: Next compiles it itself.
  transpilePackages: ["@__APP_SLUG__/core"],
  experimental: {
    // The root layout lives under `app/[lang]`: an unknown address has no
    // shared layout to render the not-found page in. It goes through
    // `app/global-not-found.tsx` (Next.js 16 docs, not-found.md).
    globalNotFound: true,
  },
  // Applied before the proxy, so before the rewrite to `/en/…`.
  async redirects() {
    return [
      // English has no prefix: one address per page.
      { source: "/en", destination: "/", permanent: true },
      { source: "/en/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
