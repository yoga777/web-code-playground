import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadState, saveState, publicProject } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Buka project publik/unlisted lewat slug — views bertambah +1. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser(true);
  const state = await loadState();
  const project = state.projects.find((p) => p.slug === slug);
  if (!project) return NextResponse.json({ error: "Project tidak ditemukan." }, { status: 404 });
  const isOwner = project.ownerId === user?.id;
  if (project.visibility === "private" && !isOwner) {
    return NextResponse.json({ error: "Project ini privat." }, { status: 403 });
  }
  if (!isOwner) {
    project.views += 1;
    await saveState(state);
  }
  const ownerName = state.users.find((u) => u.id === project.ownerId)?.name || "Tamu";
  return NextResponse.json({
    project: { ...publicProject(project, user?.id), ownerName, mine: isOwner },
  });
}
