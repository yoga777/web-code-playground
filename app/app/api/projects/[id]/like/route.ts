import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { loadState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * Toggle suka (like) pada project publik.
 * WAJIB LOGIN: hanya user terdaftar (role user/admin) yang boleh menyukai.
 * Sesi tamu / belum bersesi ditolak 401.
 */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user || user.role === "guest") {
    return NextResponse.json(
      { error: "Masuk dulu untuk menyukai code ini.", needLogin: true },
      { status: 401 }
    );
  }
  const state = await loadState();
  const project = state.projects.find((p) => p.id === id);
  if (!project) return NextResponse.json({ error: "Project tidak ditemukan." }, { status: 404 });
  if (project.visibility === "private" && project.ownerId !== user.id) {
    return NextResponse.json({ error: "Project ini privat." }, { status: 403 });
  }
  const idx = project.likedBy.indexOf(user.id);
  let liked: boolean;
  if (idx >= 0) {
    project.likedBy.splice(idx, 1);
    liked = false;
  } else {
    project.likedBy.push(user.id);
    liked = true;
  }
  await saveState(state);
  return NextResponse.json({ liked, likes: project.likedBy.length });
}
