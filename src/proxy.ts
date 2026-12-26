import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE, authToken } from "@/lib/auth";

/** Every page AND every photo/music file needs the login cookie. */
export async function proxy(req: NextRequest) {
  const ok = req.cookies.get(AUTH_COOKIE)?.value === (await authToken());
  if (ok) return NextResponse.next();
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/api/") || /\.\w+$/.test(pathname)) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  // public: the login page itself, its API, Next.js build files and the favicon
  matcher: ["/((?!login|api/login|_next/static|icon.svg|favicon.ico).*)"],
};
