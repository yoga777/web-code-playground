import crypto from "crypto";

// ============================================================
// Login dengan Google (OAuth 2.0) — manual via fetch ke endpoint
// Google, TANPA library tambahan. Pola yang sama seperti
// Google Auth UndanganKita yang sudah terbukti.
// ============================================================

export const GOOGLE_STATE_COOKIE = "wcp_google_state";
export const GOOGLE_STATE_MAX_AGE = 60 * 10; // 10 menit

export function googleClientId(): string {
  return process.env.GOOGLE_CLIENT_ID || "";
}

export function googleClientSecret(): string {
  return process.env.GOOGLE_CLIENT_SECRET || "";
}

/**
 * Base URL publik untuk membentuk redirect_uri:
 * NEXT_PUBLIC_SITE_URL bila terisi, selain itu origin request.
 */
export function siteBase(req: Request): string {
  const fromEnv = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  return fromEnv || new URL(req.url).origin;
}

export function googleRedirectUri(req: Request): string {
  return `${siteBase(req)}/api/auth/google/callback`;
}

/** Tujuan setelah login: hanya path internal yang diterima. */
export function safeNext(raw: string | null | undefined): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/dashboard";
}

export function googleStateCookieOpts() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: GOOGLE_STATE_MAX_AGE,
    secure: process.env.NODE_ENV === "production",
  };
}

export function randomState(): string {
  return crypto.randomBytes(24).toString("hex");
}
