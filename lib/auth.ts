// Simple password login for the admin page.
// The password comes from the ADMIN_PASSWORD environment variable (.env.local).
// The session cookie is signed with a key derived from that password, so changing
// the password logs everyone out.

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "mds_admin";
const MAX_AGE = 60 * 60 * 24 * 30; // stay logged in for 30 days

function password() {
  return process.env.ADMIN_PASSWORD || "";
}

export function adminConfigured() {
  return password().length >= 8;
}

function key() {
  return createHash("sha256").update(`mds-admin-session:${password()}`).digest();
}

function sign(value: string) {
  return createHmac("sha256", key()).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  return adminConfigured() && safeEqual(input, password());
}

export async function startSession() {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE;
  (await cookies()).set(COOKIE, `${expires}.${sign(String(expires))}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const value = (await cookies()).get(COOKIE)?.value ?? "";
  const [expires, sig] = value.split(".");
  if (!expires || !sig || !safeEqual(sig, sign(expires))) return false;
  return Number(expires) * 1000 > Date.now();
}

/** Call at the top of every admin server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Not logged in");
}
