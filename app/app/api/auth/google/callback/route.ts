import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { readToken, setSessionCookie } from "@/lib/auth";
import { loadState, saveState, hashPassword, uid } from "@/lib/store";
import {
  GOOGLE_STATE_COOKIE,
  googleClientId,
  googleClientSecret,
  googleRedirectUri,
  safeNext,
} from "@/lib/google";
import { DEFAULT_THEME, type User } from "@/lib/types";

export const dynamic = "force-dynamic";

function redirectLogin(req: Request, error: string) {
  return NextResponse.redirect(new URL(`/login?error=${error}`, new URL(req.url).origin));
}

/**
 * Callback OAuth Google: verifikasi state -> tukar code -> ambil
 * userinfo -> cari/buat user berdasarkan email -> pasang cookie
 * sesi yang SAMA seperti login kata sandi -> redirect ke `next`.
 * Semua kegagalan diarahkan ke /login dengan pesan ramah generik;
 * tidak ada detail teknis/token yang bocor ke URL atau log.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const jar = await cookies();

  // 1) Verifikasi state terhadap cookie bertanda tangan (sekali pakai).
  const payload = readToken(jar.get(GOOGLE_STATE_COOKIE)?.value);
  jar.delete(GOOGLE_STATE_COOKIE);
  const stateParam = url.searchParams.get("state") || "";
  const expected = typeof payload?.s === "string" ? payload.s : "";
  const stateOk =
    expected.length > 0 &&
    expected.length === stateParam.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(stateParam));
  if (!stateOk) {
    return redirectLogin(req, "google_state");
  }
  const next = safeNext(typeof payload?.next === "string" ? payload.next : null);

  const code = url.searchParams.get("code");
  const clientId = googleClientId();
  const clientSecret = googleClientSecret();
  if (!code || !clientId || !clientSecret || url.searchParams.get("error")) {
    return redirectLogin(req, "google_gagal");
  }

  try {
    // 2) Tukar authorization code dengan access token.
    //    Timeout tegas: koneksi ke Google yang menggantung harus berakhir
    //    sebagai google_gagal, bukan request yang menggantung.
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: googleRedirectUri(req),
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!tokenRes.ok) return redirectLogin(req, "google_gagal");
    const tokenData = await tokenRes.json().catch(() => null);
    const accessToken = tokenData?.access_token;
    if (!accessToken) return redirectLogin(req, "google_gagal");

    // 3) Ambil profil pengguna dari userinfo Google.
    const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(15000),
    });
    if (!infoRes.ok) return redirectLogin(req, "google_gagal");
    const info = await infoRes.json().catch(() => null);
    const email = String(info?.email || "").trim().toLowerCase();
    const emailVerified = info?.email_verified === true || info?.email_verified === "true";
    if (!email || !emailVerified) return redirectLogin(req, "google_gagal");

    // 4) Cari akun berdasarkan email (case-insensitive). Akun yang sudah
    //    ada dipakai apa adanya — termasuk akun hasil daftar kata sandi,
    //    TIDAK dibuat akun ganda. Belum ada -> buat user baru.
    const appState = await loadState();
    let user: User | undefined = appState.users.find(
      (u) => u.email === email && u.role !== "guest"
    );
    if (!user) {
      const salt = crypto.randomBytes(16).toString("hex");
      user = {
        id: uid("u_"),
        email,
        name: String(info?.name || "").trim() || email.split("@")[0],
        // Hash dari string acak kuat yang tidak pernah dibagikan:
        // akun ini hanya bisa masuk lewat Google, bukan form kata sandi.
        passwordHash: hashPassword(crypto.randomBytes(32).toString("hex"), salt),
        salt,
        provider: "google",
        role: "user",
        theme: { ...DEFAULT_THEME },
        createdAt: new Date().toISOString(),
      };
      appState.users.push(user);
      await saveState(appState);
    }

    // 5) Cookie sesi identik dengan login kata sandi.
    await setSessionCookie(user.id);
    return NextResponse.redirect(new URL(next, url.origin));
  } catch {
    return redirectLogin(req, "google_gagal");
  }
}
