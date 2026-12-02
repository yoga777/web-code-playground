import crypto from "crypto";
import { cookies } from "next/headers";
import { loadState, saveState, uid } from "./store";
import { DEFAULT_THEME, type User } from "./types";

// ============================================================
// Sesi STATELESS: cookie berisi payload + tanda tangan HMAC-SHA256.
// Tidak ada sesi yang disimpan di file/memory -> aman di serverless.
// ============================================================

const SECRET = process.env.SESSION_SECRET || "dev-secret-web-code-playground-ganti-di-produksi";
export const SESSION_COOKIE = "wcp_session";
export const GUEST_COOKIE = "wcp_guest";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 hari

function sign(data: string): string {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}

export function makeToken(payload: Record<string, unknown>): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return body + "." + sign(body);
}

export function readToken(token: string | undefined): Record<string, any> | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function cookieOpts() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  };
}

export async function setSessionCookie(userId: string) {
  const jar = await cookies();
  const token = makeToken({ uid: userId, exp: Math.floor(Date.now() / 1000) + MAX_AGE });
  jar.set(SESSION_COOKIE, token, cookieOpts());
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/** User dari cookie sesi (login). Null bila tidak login. */
export async function getSessionUser(): Promise<User | null> {
  const jar = await cookies();
  const payload = readToken(jar.get(SESSION_COOKIE)?.value);
  if (!payload?.uid) return null;
  const state = await loadState();
  return state.users.find((u) => u.id === payload.uid) || null;
}

/**
 * User "saat ini": user login bila ada; selain itu TAMU anonim persisten —
 * record tamu dibuat di DB dan id-nya disimpan di cookie bertanda tangan,
 * sehingga pekerjaan tamu tersimpan di DB & muncul di "Coding saya"
 * pada browser yang sama lintas request/sesi.
 */
export async function getCurrentUser(createGuest = true): Promise<User | null> {
  const sessionUser = await getSessionUser();
  if (sessionUser) return sessionUser;

  const jar = await cookies();
  const payload = readToken(jar.get(GUEST_COOKIE)?.value);
  const state = await loadState();
  if (payload?.uid) {
    const guest = state.users.find((u) => u.id === payload.uid && u.role === "guest");
    if (guest) return guest;
  }
  if (!createGuest) return null;

  const guest: User = {
    id: uid("g_"),
    email: "",
    name: "Tamu",
    passwordHash: "",
    salt: "",
    role: "guest",
    theme: { ...DEFAULT_THEME },
    createdAt: new Date().toISOString(),
  };
  state.users.push(guest);
  await saveState(state);
  const token = makeToken({ uid: guest.id, exp: Math.floor(Date.now() / 1000) + MAX_AGE });
  jar.set(GUEST_COOKIE, token, cookieOpts());
  return guest;
}
