import { authkitMiddleware } from "@workos-inc/authkit-nextjs";
import type { NextFetchEvent, NextRequest } from "next/server";
import { NextResponse } from "next/server";

const workosMiddlewareOptions = {
  middlewareAuth: {
    enabled: true,
    unauthenticatedPaths: [
      "/",
      "/login",
      "/logout",
      "/callback",
      "/home",
      "/home/threads",
      "/home/threads/:threadId",
      "/workspace",
      "/onboarding",
      "/api/onboarding/complete",
      "/api/describe-url",
      "/api/onboarding/status",
      "/search",
      "/settings",
      "/settings/linked-accounts",
      "/customers",
      "/replies",
      "/api/x/connect",
      "/api/x/callback",
      "/api/x/session",
      "/api/x/encrypt",
      "/api/opengraph",
      "/post/:tweetId",
    ],
  },
};

function runWorkosMiddleware(req: NextRequest, ev: NextFetchEvent) {
  // Use the active host so authentication works on localhost, Vercel previews,
  // and both production domains. Every resulting callback must also be allow-
  // listed in the matching WorkOS environment.
  const redirectUri = new URL("/callback", req.url).toString();

  return authkitMiddleware({
    ...workosMiddlewareOptions,
    redirectUri,
  })(req, ev);
}

export default async function middleware(req: NextRequest, ev: NextFetchEvent) {
  // Authentication remains available, but onboarding is no longer a routing gate.
  // Public routes such as `/` are controlled by `unauthenticatedPaths` above.
  const workosRes = await runWorkosMiddleware(req, ev);
  return workosRes ?? NextResponse.next();
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
