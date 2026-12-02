import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadState, saveState, publicUser } from "@/lib/store";

export const dynamic = "force-dynamic";

/** User saat ini (login atau tamu anonim persisten — dibuat bila belum ada). */
export async function GET() {
  const user = await getCurrentUser(true);
  if (!user) return NextResponse.json({ user: null });
  return NextResponse.json({ user: publicUser(user) });
}

/** Simpan preferensi tema per akun. */
export async function PATCH(req: Request) {
  const user = await getCurrentUser(true);
  if (!user) return NextResponse.json({ error: "Tidak ada sesi." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const state = await loadState();
  const target = state.users.find((u) => u.id === user.id);
  if (!target) return NextResponse.json({ error: "User tidak ditemukan." }, { status: 404 });
  if (body.theme) {
    target.theme = {
      mode: ["sistem", "terang", "gelap"].includes(body.theme.mode) ? body.theme.mode : target.theme.mode,
      accent: ["biru", "ungu", "hijau"].includes(body.theme.accent) ? body.theme.accent : target.theme.accent,
      editorTheme: typeof body.theme.editorTheme === "string" ? body.theme.editorTheme : target.theme.editorTheme,
    };
  }
  if (typeof body.name === "string" && body.name.trim() && target.role !== "guest") {
    target.name = body.name.trim();
  }
  await saveState(state);
  return NextResponse.json({ user: publicUser(target) });
}
