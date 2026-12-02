import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadState, saveState, uid } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Catat satu eksekusi (dipanggil editor setiap tombol Jalankan ditekan). */
export async function POST(req: Request) {
  const user = await getCurrentUser(true);
  if (!user) return NextResponse.json({ error: "Tidak ada sesi." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const state = await loadState();
  state.executions.push({
    id: uid("e_"),
    userId: user.id,
    projectId: body.projectId || null,
    language: String(body.language || "website"),
    status: body.status === "error" ? "error" : "ok",
    durationMs: Math.max(0, Math.min(60000, Number(body.durationMs) || 0)),
    createdAt: new Date().toISOString(),
  });
  // Jaga ukuran log: simpan 5000 eksekusi terakhir.
  if (state.executions.length > 5000) {
    state.executions = state.executions.slice(-5000);
  }
  await saveState(state);
  return NextResponse.json({ ok: true, total: state.executions.length });
}
