import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { AppState, Project, ThemePrefs, User } from "./types";
import { DEFAULT_THEME } from "./types";
import { starterFiles, toLanguageConfigs, TEMPLATES } from "./catalog";

// ============================================================
// Store: SELURUH state aplikasi = satu dokumen JSON.
// - Bila env Supabase terisi  -> satu baris JSONB tabel app_state (REST).
//   Gagal fetch = THROW (anti split-brain; jangan diam-diam pindah sumber).
// - Bila env kosong           -> fallback file data/db.json (dev lokal).
// Pola yang sama seperti UndanganKita.
// ============================================================

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
export const USING_SUPABASE = Boolean(SUPABASE_URL && SERVICE_KEY);

const DB_FILE = path.join(process.cwd(), "data", "db.json");

export function uid(prefix = ""): string {
  return prefix + crypto.randomBytes(8).toString("hex") + Date.now().toString(36);
}

export function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return (base || "code") + "-" + crypto.randomBytes(3).toString("hex");
}

export function hashPassword(password: string, salt: string): string {
  return crypto.createHash("sha256").update(salt + ":" + password).digest("hex");
}

function makeUser(email: string, name: string, password: string, role: User["role"]): User {
  const salt = crypto.randomBytes(8).toString("hex");
  return {
    id: uid("u_"),
    email,
    name,
    passwordHash: hashPassword(password, salt),
    salt,
    role,
    theme: { ...DEFAULT_THEME },
    createdAt: new Date().toISOString(),
  };
}

function seedState(): AppState {
  const admin = makeUser("admin@demo.id", "Admin Playground", "admin123", "admin");
  const demo = makeUser("user@demo.id", "Pengguna Demo", "user123", "user");
  const now = Date.now();
  const projects: Project[] = TEMPLATES.map((t, i) => ({
    id: uid("p_"),
    slug: slugify(t.name),
    ownerId: demo.id,
    title: t.name,
    language: t.language,
    files: t.files.map((f) => ({ ...f })),
    visibility: "public",
    views: 0,
    likedBy: [],
    isExample: true,
    createdAt: new Date(now - i * 86400000).toISOString(),
    updatedAt: new Date(now - i * 86400000).toISOString(),
  }));
  // Tambahan contoh mandiri
  projects.push({
    id: uid("p_"),
    slug: slugify("Belajar Python Pertama"),
    ownerId: demo.id,
    title: "Belajar Python Pertama",
    language: "python",
    files: starterFiles("python"),
    visibility: "public",
    views: 0,
    likedBy: [],
    isExample: true,
    createdAt: new Date(now - 10 * 86400000).toISOString(),
    updatedAt: new Date(now - 10 * 86400000).toISOString(),
  });
  return {
    users: [admin, demo],
    projects,
    executions: [],
    languages: toLanguageConfigs(),
    settings: { maintenance: false },
    seq: 1,
  };
}

// ---------- Backend: Supabase REST ----------
async function supabaseLoad(): Promise<AppState | null> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/app_state?id=eq.1&select=state`, {
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase load gagal: ${res.status} ${await res.text()}`);
  const rows = await res.json();
  if (!rows || rows.length === 0) return null;
  return rows[0].state as AppState;
}

async function supabaseSave(state: AppState): Promise<void> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/app_state`, {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({ id: 1, state, updated_at: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`Supabase save gagal: ${res.status} ${await res.text()}`);
}

// ---------- Backend: file lokal ----------
async function fileLoad(): Promise<AppState | null> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return JSON.parse(raw) as AppState;
  } catch {
    return null;
  }
}

async function fileSave(state: AppState): Promise<void> {
  await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(state, null, 2), "utf8");
}

// ---------- API publik store ----------
export async function loadState(): Promise<AppState> {
  let state: AppState | null;
  if (USING_SUPABASE) {
    state = await supabaseLoad(); // throw bila gagal — anti split-brain
  } else {
    state = await fileLoad();
  }
  if (!state || !Array.isArray(state.users)) {
    state = seedState();
    await saveState(state);
  }
  return state;
}

export async function saveState(state: AppState): Promise<void> {
  if (USING_SUPABASE) {
    await supabaseSave(state);
  } else {
    await fileSave(state);
  }
}

/** Baca-ubah-simpan dalam satu langkah (cukup untuk skala aplikasi ini). */
export async function mutate<T>(fn: (state: AppState) => T): Promise<T> {
  const state = await loadState();
  const result = fn(state);
  await saveState(state);
  return result;
}

/** Bentuk user yang aman dikirim ke client (tanpa hash/salt). */
export function publicUser(u: User) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    // Buang medan skema lama (warna aksen); mode lama diteruskan apa adanya
    // agar klien bisa memigrasikannya sekali (mis. "sistem" -> gelap/terang).
    theme: {
      mode: (u.theme?.mode as ThemePrefs["mode"]) || "gelap",
      editorTheme: u.theme?.editorTheme || "default",
    },
    createdAt: u.createdAt,
  };
}

export function publicProject(p: Project, viewerId?: string) {
  return {
    id: p.id,
    slug: p.slug,
    ownerId: p.ownerId,
    title: p.title,
    language: p.language,
    files: p.files,
    visibility: p.visibility,
    views: p.views,
    likes: p.likedBy.length,
    liked: viewerId ? p.likedBy.includes(viewerId) : false,
    isExample: !!p.isExample,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}
