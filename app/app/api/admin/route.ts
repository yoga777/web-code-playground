import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { loadState, saveState, publicUser, publicProject } from "@/lib/store";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return null;
  return user;
}

/** Ringkasan admin: user, project, eksekusi, bahasa, pengaturan. Hanya admin. */
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Khusus admin." }, { status: 403 });
  const state = await loadState();
  return NextResponse.json({
    totals: {
      users: state.users.filter((u) => u.role !== "guest").length,
      guests: state.users.filter((u) => u.role === "guest").length,
      projects: state.projects.length,
      publicProjects: state.projects.filter((p) => p.visibility === "public").length,
      executions: state.executions.length,
      views: state.projects.reduce((s, p) => s + p.views, 0),
      likes: state.projects.reduce((s, p) => s + p.likedBy.length, 0),
    },
    users: state.users
      .filter((u) => u.role !== "guest")
      .map((u) => ({ ...publicUser(u), projectCount: state.projects.filter((p) => p.ownerId === u.id).length })),
    projects: state.projects
      .slice()
      .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
      .slice(0, 20)
      .map((p) => ({
        ...publicProject(p),
        ownerName: state.users.find((u) => u.id === p.ownerId)?.name || "Tamu",
      })),
    languages: state.languages,
    settings: state.settings,
  });
}

/** Ubah pengaturan: toggle bahasa aktif / mode maintenance. Hanya admin. */
export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Khusus admin." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const state = await loadState();
  if (typeof body.maintenance === "boolean") {
    state.settings.maintenance = body.maintenance;
  }
  if (body.languageId && typeof body.enabled === "boolean") {
    const lang = state.languages.find((l) => l.id === body.languageId);
    if (lang) lang.enabled = body.enabled;
  }
  await saveState(state);
  return NextResponse.json({ ok: true, languages: state.languages, settings: state.settings });
}
