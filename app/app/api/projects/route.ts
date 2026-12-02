import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadState, saveState, publicProject, slugify, uid } from "@/lib/store";
import { starterFiles, languageDef, TEMPLATES } from "@/lib/catalog";
import type { Project, Visibility } from "@/lib/types";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 10;

/**
 * Daftar project.
 * tab=trending|terbaru -> project publik; tab=mine -> milik user saat ini (termasuk tamu).
 * q=pencarian judul, lang=id bahasa, page=halaman (10/baris).
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const tab = url.searchParams.get("tab") || "terbaru";
  const q = (url.searchParams.get("q") || "").toLowerCase();
  const lang = url.searchParams.get("lang") || "";
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const user = await getCurrentUser(true);
  const state = await loadState();

  let list: Project[];
  if (tab === "mine") {
    list = state.projects.filter((p) => p.ownerId === user?.id);
  } else {
    list = state.projects.filter((p) => p.visibility === "public");
  }
  if (lang) list = list.filter((p) => p.language === lang);
  if (q) list = list.filter((p) => p.title.toLowerCase().includes(q));

  if (tab === "trending") {
    list.sort((a, b) => b.views + b.likedBy.length * 5 - (a.views + a.likedBy.length * 5));
  } else {
    list.sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
  }

  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const slice = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const ownerName = (id: string) => state.users.find((u) => u.id === id)?.name || "Tamu";
  return NextResponse.json({
    projects: slice.map((p) => ({ ...publicProject(p, user?.id), ownerName: ownerName(p.ownerId), mine: p.ownerId === user?.id })),
    total,
    page,
    pages,
  });
}

/** Buat project baru dari bahasa (starter) atau dari template. */
export async function POST(req: Request) {
  const user = await getCurrentUser(true);
  if (!user) return NextResponse.json({ error: "Tidak ada sesi." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const state = await loadState();

  let title = "Untitled";
  let language = String(body.language || "website");
  let files = starterFiles(language);
  let visibility: Visibility = "public";

  if (body.templateId) {
    const tpl = TEMPLATES.find((t) => t.id === body.templateId);
    if (!tpl) return NextResponse.json({ error: "Template tidak ditemukan." }, { status: 404 });
    title = tpl.name;
    language = tpl.language;
    files = tpl.files.map((f) => ({ ...f }));
  }
  if (body.title) title = String(body.title).slice(0, 80);
  if (["private", "public", "unlisted"].includes(body.visibility)) visibility = body.visibility;
  if (!languageDef(language)) language = "website";

  const now = new Date().toISOString();
  const project: Project = {
    id: uid("p_"),
    slug: slugify(title),
    ownerId: user.id,
    title,
    language,
    files,
    visibility,
    views: 0,
    likedBy: [],
    createdAt: now,
    updatedAt: now,
  };
  state.projects.push(project);
  await saveState(state);
  return NextResponse.json({ project: publicProject(project, user.id) }, { status: 201 });
}
