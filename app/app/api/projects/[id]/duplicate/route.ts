import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadState, saveState, publicProject, slugify, uid } from "@/lib/store";
import type { Project } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Duplikat / fork project menjadi milik user saat ini. */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser(true);
  if (!user) return NextResponse.json({ error: "Tidak ada sesi." }, { status: 401 });
  const state = await loadState();
  const src = state.projects.find((p) => p.id === id);
  if (!src) return NextResponse.json({ error: "Project tidak ditemukan." }, { status: 404 });
  if (src.ownerId !== user.id && src.visibility === "private") {
    return NextResponse.json({ error: "Project ini privat." }, { status: 403 });
  }
  const now = new Date().toISOString();
  const copy: Project = {
    ...src,
    id: uid("p_"),
    slug: slugify(src.title + " salinan"),
    ownerId: user.id,
    title: src.title + " (Salinan)",
    files: src.files.map((f) => ({ ...f })),
    views: 0,
    likedBy: [],
    isExample: false,
    createdAt: now,
    updatedAt: now,
  };
  state.projects.push(copy);
  await saveState(state);
  return NextResponse.json({ project: publicProject(copy, user.id) }, { status: 201 });
}
