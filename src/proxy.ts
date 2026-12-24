import { getCookieCache, getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { COMPLETE_PROFILE, isProfileComplete } from "@/lib/profile-complete";

// private pages: no session cookie -> login, then come back here.
// a logged in user always has the cookie, so a reload never lands on login.
// a google or facebook account without its group and place goes to /complete-profile first
export async function proxy(request: NextRequest) {
  const back = request.nextUrl.pathname + request.nextUrl.search;
  if (!getSessionCookie(request)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("redirect", back);
    return NextResponse.redirect(url);
  }
  // the short lived signed copy of the session; when it has run out the page itself checks the database
  const cached = await getCookieCache(request, {
    secret: process.env.BETTER_AUTH_SECRET || "local-dev-secret-change-me",
    isSecure: request.nextUrl.protocol === "https:",
  }).catch(() => null);
  if (cached?.user && !isProfileComplete(cached.user as Parameters<typeof isProfileComplete>[0])) {
    const url = new URL(COMPLETE_PROFILE, request.url);
    url.searchParams.set("next", back);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/donation-requests/:id", "/funding"],
};
