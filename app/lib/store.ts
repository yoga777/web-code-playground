import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { AppState, Project, ThemePrefs, User } from "./types";
import { DEFAULT_THEME } from "./types";
import { toLanguageConfigs } from "./catalog";
import { buildOrganicSeed, SEED_VERSION } from "./seed";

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
  // Dataset contoh organik v2 (persona + project + log eksekusi).
  const organic = buildOrganicSeed(Date.now(), [demo.id, admin.id]);
  return {
    users: [admin, demo, ...organic.users],
    projects: organic.projects,
    executions: organic.executions,
    languages: toLanguageConfigs(),
    settings: { maintenance: false },
    seq: 1,
    seedVersion: SEED_VERSION,
  };
}

/**
 * Migrasi dataset seed lama -> organik terbaru. Jalan SEKALI saat
 * loadState menemukan seedVersion lebih lama (state live lama
 * tidak punya field ini = versi 1).
 *
 * Yang DIGANTI: project contoh lama (isExample) + akun persona
 * seed lama (id "seed_*") + log eksekusi milik persona lama.
 * Yang DIPERTAHANKAN persis: semua user sungguhan & akun demo,
 * project buatan user/tamu, like user sungguhan di project
 * mereka, eksekusi sungguhan, settings & languages.
 * (Like user sungguhan pada project contoh lama ikut hilang
 * bersama project-nya — memang tidak ada padanannya di set baru.)
 */
function migrateSeed(state: AppState): void {
  if (!Array.isArray(state.projects)) state.projects = [];
  if (!Array.isArray(state.executions)) state.executions = [];

  const personaIds = new Set(
    state.users.filter((u) => u.id.startsWith("seed_")).map((u) => u.id)
  );
  const oldSeedProjectIds = new Set(
    state.projects.filter((p) => p.isExample).map((p) => p.id)
  );

  state.users = state.users.filter((u) => !personaIds.has(u.id));
  state.projects = state.projects.filter((p) => !oldSeedProjectIds.has(p.id));
  state.executions = state.executions.filter((e) => !personaIds.has(e.userId));
  // Persona lama tidak boleh menyisakan like di project yang dipertahankan.
  for (const p of state.projects) {
    if (p.likedBy?.some((id) => personaIds.has(id))) {
      p.likedBy = p.likedBy.filter((id) => !personaIds.has(id));
    }
  }

  const demo = state.users.find((u) => u.email === "user@demo.id");
  const admin = state.users.find((u) => u.email === "admin@demo.id");
  const extras = [demo?.id, admin?.id].filter((x): x is string => Boolean(x));
  const organic = buildOrganicSeed(Date.now(), extras);
  state.users.push(...organic.users);
  state.projects.push(...organic.projects);
  state.executions.push(...organic.executions);
  state.seedVersion = SEED_VERSION;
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
    return state;
  }
  // Migrasi seed sekali jalan: state lama (termasuk state live
  // hasil seed v1) tidak punya seedVersion -> dianggap versi 1.
  if ((state.seedVersion ?? 1) < SEED_VERSION) {
    migrateSeed(state);
    await saveState(state);
  }
  // Sinkronkan flag runnable & jalur eksekusi dari katalog kode:
  // state lama menyimpan runnable:false untuk bahasa yang kini
  // dijalankan di server (PHP/Java/C/C++/Go). Flag `enabled`
  // (pilihan admin) tidak disentuh.
  if (Array.isArray(state.languages)) {
    const katalog = toLanguageConfigs();
    let berubah = false;
    for (const l of state.languages) {
      const k = katalog.find((x) => x.id === l.id);
      if (k && (l.runnable !== k.runnable || l.execution !== k.execution)) {
        l.runnable = k.runnable;
        l.execution = k.execution;
        berubah = true;
      }
    }
    if (berubah) await saveState(state);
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
