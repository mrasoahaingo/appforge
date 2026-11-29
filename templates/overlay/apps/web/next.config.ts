import type { NextConfig } from "next";

// What create-next-app generated, kept as is (bundler, Tailwind loader,
// defaults of the day). appforge's settings are layered on top here, so a new
// Next.js default never has to be merged by hand.
import initConfig from "./next.config.init";

const nextConfig: NextConfig = {
  ...initConfig,
  // `@__APP_SLUG__/core` ships as TypeScript source: Next compiles it itself.
  transpilePackages: [...(initConfig.transpilePackages ?? []), "@__APP_SLUG__/core"],
  experimental: {
    ...initConfig.experimental,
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
