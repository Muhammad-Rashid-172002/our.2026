import { NextResponse } from "next/server";
import { LOGIN } from "@/content/login";
import { AUTH_COOKIE, authToken, checkCredentials } from "@/lib/auth";

export async function POST(req: Request) {
  const { username = "", password = "" } = await req.json().catch(() => ({}));
  if (!checkCredentials(String(username), String(password))) {
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE, await authToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && req.url.startsWith("https"),
    path: "/",
    maxAge: 60 * 60 * 24 * LOGIN.days,
  });
  return res;
}
