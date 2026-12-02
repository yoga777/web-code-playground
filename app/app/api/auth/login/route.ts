import { NextResponse } from "next/server";
import { loadState, hashPassword, publicUser } from "@/lib/store";
import { setSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));
  const cleanEmail = String(email || "").trim().toLowerCase();
  const state = await loadState();
  const user = state.users.find((u) => u.email === cleanEmail && u.role !== "guest");
  if (!user || user.passwordHash !== hashPassword(String(password || ""), user.salt)) {
    return NextResponse.json({ error: "Email atau kata sandi salah." }, { status: 401 });
  }
  await setSessionCookie(user.id);
  return NextResponse.json({ user: publicUser(user) });
}
