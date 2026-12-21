import { NextRequest, NextResponse } from "next/server";

/**
 * Hostname-based subdomain routing for Vercel deployments:
 * - demoapp.<domain> -> /demoapp (interactive sample app emitting OTel-shaped spans)
 * - demo.<domain>    -> /demo    (Armillary live architecture showcase)
 * - <domain>         -> marketing site & docs
 */
export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").toLowerCase().split(":")[0];
  const { pathname } = req.nextUrl;

  // Never rewrite Next.js internals, static assets, or favicon.
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  if (host.startsWith("demoapp.") && !pathname.startsWith("/demoapp")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/" ? "/demoapp" : `/demoapp${pathname}`;
    return NextResponse.rewrite(url);
  }

  if (host.startsWith("demo.") && !pathname.startsWith("/demo")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/" ? "/demo" : `/demo${pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|logo.svg).*)"],
};
