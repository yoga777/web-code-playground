import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadState, saveState, publicProject } from "@/lib/store";

export const dynamic = "force-dynamic";

async function findOwned(id: string) {
  const user = await getCurrentUser(true);
  const state = await loadState();
  const project = state.projects.find((p) => p.id === id);
  return { user, state, project };
}

/** Ambil satu project (pemilik, atau siapa pun bila publik/unlisted). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, state, project } = await findOwned(id);
  if (!project) return NextResponse.json({ error: "Project tidak ditemukan." }, { status: 404 });
  const isOwner = project.ownerId === user?.id;
  if (!isOwner && project.visibility === "private") {
    return NextResponse.json({ error: "Project ini privat." }, { status: 403 });
  }
  const ownerName = state.users.find((u) => u.id === project.ownerId)?.name || "Tamu";
  return NextResponse.json({ project: { ...publicProject(project, user?.id), ownerName, mine: isOwner } });
}

/** Autosave / ubah judul, files, visibilitas. Hanya pemilik. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, state, project } = await findOwned(id);
  if (!project) return NextResponse.json({ error: "Project tidak ditemukan." }, { status: 404 });
  if (project.ownerId !== user?.id) return NextResponse.json({ error: "Bukan project Anda." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (typeof body.title === "string" && body.title.trim()) project.title = body.title.slice(0, 80);
  if (Array.isArray(body.files)) {
    project.files = body.files
      .filter((f: any) => f && typeof f.name === "string" && typeof f.content === "string")
      .map((f: any) => ({ name: f.name.slice(0, 60), language: String(f.language || "text"), content: f.content }));
  }
  if (["private", "public", "unlisted"].includes(body.visibility)) project.visibility = body.visibility;
  project.updatedAt = new Date().toISOString();
  await saveState(state);
  return NextResponse.json({ project: publicProject(project, user?.id), savedAt: project.updatedAt });
}

/** Hapus project. Hanya pemilik. */
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, state, project } = await findOwned(id);
  if (!project) return NextResponse.json({ error: "Project tidak ditemukan." }, { status: 404 });
  if (project.ownerId !== user?.id) return NextResponse.json({ error: "Bukan project Anda." }, { status: 403 });
  state.projects = state.projects.filter((p) => p.id !== id);
  await saveState(state);
  return NextResponse.json({ ok: true });
}
