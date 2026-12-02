import { NextResponse } from "next/server";
import crypto from "crypto";
import { loadState, saveState, hashPassword, publicUser, uid } from "@/lib/store";
import { setSessionCookie } from "@/lib/auth";
import { DEFAULT_THEME } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { name, email, password } = await req.json().catch(() => ({}));
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!name || !cleanEmail || !password || String(password).length < 6) {
    return NextResponse.json(
      { error: "Nama, email, dan kata sandi (min. 6 karakter) wajib diisi." },
      { status: 400 }
    );
  }
  const state = await loadState();
  if (state.users.some((u) => u.email === cleanEmail && u.role !== "guest")) {
    return NextResponse.json({ error: "Email sudah terdaftar. Silakan masuk." }, { status: 409 });
  }
  const salt = crypto.randomBytes(8).toString("hex");
  const user = {
    id: uid("u_"),
    email: cleanEmail,
    name: String(name).trim(),
    passwordHash: hashPassword(String(password), salt),
    salt,
    role: "user" as const,
    theme: { ...DEFAULT_THEME },
    createdAt: new Date().toISOString(),
  };
  state.users.push(user);
  await saveState(state);
  await setSessionCookie(user.id);
  return NextResponse.json({ user: publicUser(user) });
}
