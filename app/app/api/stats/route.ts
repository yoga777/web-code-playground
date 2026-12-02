import { NextResponse } from "next/server";
import { loadState } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Statistik publik REAL dari database. */
export async function GET() {
  const state = await loadState();
  const publik = state.projects.filter((p) => p.visibility === "public");
  return NextResponse.json({
    totalProjects: publik.length,
    totalViews: publik.reduce((s, p) => s + p.views, 0),
    totalLikes: publik.reduce((s, p) => s + p.likedBy.length, 0),
    totalExecutions: state.executions.length,
    totalUsers: state.users.filter((u) => u.role !== "guest").length,
    maintenance: state.settings.maintenance,
    languages: state.languages,
  });
}
