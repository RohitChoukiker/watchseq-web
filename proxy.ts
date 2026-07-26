import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const hasSessionHint = request.cookies.get("watchseq_session")?.value === "1";
  if (!hasSessionHint) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return response;
}

export const config = { matcher: ["/dashboard/:path*"] };
