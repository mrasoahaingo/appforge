import { NextResponse, type NextRequest } from "next/server";

import { LOCALE_HEADER } from "@/lib/locale-header";

// Next.js 16 renamed `middleware.ts` to `proxy.ts`; the file lives in `src/`,
// next to `app/`.

// Pages live under `app/[lang]`. French has its prefix in the address
// (`/fr/terms`); English, the default language, has none: `/terms` is
// rewritten to `/en/terms` without changing the displayed address. `/en/…`
// typed by hand redirects to the unprefixed address (`next.config.ts`).
// No redirect based on the browser's language.
//
// When accounts arrive (`/appforge:auth`), wrap this function with the auth
// provider's middleware only when its keys are present (`src/lib/cloud.ts`).
function hasPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export default function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  if (hasPrefix(pathname, "/api")) return NextResponse.next();

  // The address's language, passed to pages that don't receive the `[lang]`
  // segment (the not-found page, `app/global-not-found.tsx`).
  const headers = new Headers(request.headers);
  if (hasPrefix(pathname, "/fr")) {
    headers.set(LOCALE_HEADER, "fr");
    return NextResponse.next({ request: { headers } });
  }

  headers.set(LOCALE_HEADER, "en");
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  matcher: [
    // Everything except Next.js internals and static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|txt|xml|mp4|webm)).*)",
  ],
};
