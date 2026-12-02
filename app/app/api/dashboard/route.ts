import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadState, publicProject } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Statistik dashboard user saat ini + grafik eksekusi 7 hari terakhir. */
export async function GET() {
  const user = await getCurrentUser(true);
  if (!user) return NextResponse.json({ error: "Tidak ada sesi." }, { status: 401 });
  const state = await loadState();
  const mine = state.projects.filter((p) => p.ownerId === user.id);
  const myExecs = state.executions.filter((e) => e.userId === user.id);

  const days: { date: string; label: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      date: key,
      label: d.toLocaleDateString("id-ID", { weekday: "short" }),
      count: myExecs.filter((e) => e.createdAt.slice(0, 10) === key).length,
    });
  }

  return NextResponse.json({
    user: { id: user.id, name: user.name, role: user.role },
    totalProjects: mine.length,
    totalExecutions: myExecs.length,
    totalViews: mine.reduce((s, p) => s + p.views, 0),
    totalLikes: mine.reduce((s, p) => s + p.likedBy.length, 0),
    chart7d: days,
    recentProjects: mine
      .slice()
      .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt))
      .slice(0, 5)
      .map((p) => publicProject(p, user.id)),
  });
}
