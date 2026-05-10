import { type NextRequest, NextResponse } from "next/server";

// Auth middleware removed — app uses PIN-only local authentication.
// Supabase is used only for realtime chat, snaps, stories, media.
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
