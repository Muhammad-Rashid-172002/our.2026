/**
 * ✏️ LOGIN DETAILS — change them here.
 * This file is only used on the server (login check + page protection),
 * so the password never reaches the browser.
 */
export const LOGIN = {
  username: "rashid",
  password: "sabawoon",
  // Any long random text. Changing it logs everyone out.
  secret: "our-2026-a-year-of-us-change-this-to-any-random-text",
  // How long she stays logged in (days)
  days: 30,
};
