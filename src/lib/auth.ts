import { LOGIN } from "@/content/login";

export const AUTH_COOKIE = "our2026_auth";

/** Signed token so the cookie can't be faked without knowing the secret. */
export async function authToken() {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(LOGIN.secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`${LOGIN.username}:${LOGIN.password}`));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function checkCredentials(username: string, password: string) {
  return username.trim().toLowerCase() === LOGIN.username.toLowerCase() && password === LOGIN.password;
}
