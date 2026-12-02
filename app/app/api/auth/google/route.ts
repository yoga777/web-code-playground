import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { makeToken } from "@/lib/auth";
import {
  GOOGLE_STATE_COOKIE,
  GOOGLE_STATE_MAX_AGE,
  googleClientId,
  googleRedirectUri,
  googleStateCookieOpts,
  randomState,
  safeNext,
} from "@/lib/google";

export const dynamic = "force-dynamic";

/**
 * Mulai alur login Google: simpan state acak + tujuan `next`
 * di cookie httpOnly bertanda tangan (10 menit), lalu redirect
 * ke halaman persetujuan Google.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const clientId = googleClientId();
  if (!clientId) {
    return NextResponse.redirect(new URL("/login?error=google_belum_dikonfigurasi", url.origin));
  }

  const state = randomState();
  const next = safeNext(url.searchParams.get("next"));
  const jar = await cookies();
  jar.set(
    GOOGLE_STATE_COOKIE,
    makeToken({ s: state, next, exp: Math.floor(Date.now() / 1000) + GOOGLE_STATE_MAX_AGE }),
    googleStateCookieOpts()
  );

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", googleRedirectUri(req));
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("prompt", "select_account");
  return NextResponse.redirect(authUrl);
}
