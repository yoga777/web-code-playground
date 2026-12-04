import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { neon } from "@neondatabase/serverless";
import type { AppState, Project, ThemePrefs, User } from "./types";
import { DEFAULT_THEME } from "./types";
import { toLanguageConfigs } from "./catalog";
import { buildOrganicSeed, SEED_VERSION } from "./seed";

// ============================================================
// Store: SELURUH state aplikasi = satu dokumen JSON.
// Prioritas backend:
//  1. Neon Postgres — bila ada connection string Neon (lihat
//     resolveDatabaseUrl di bawah). Satu baris JSONB tabel
//     app_state; tabel dibuat otomatis. Gagal query = THROW
//     (anti split-brain; jangan diam-diam pindah sumber).
//     Bila Neon masih kosong dan Supabase terkonfigurasi, state live
//     dari Supabase diimpor SATU KALI ke Neon, lalu Neon yang melayani.
//  2. Supabase REST  — bila env Supabase terisi (jalur lama, fallback).
//  3. File data/db.json — dev lokal tanpa env.
// Pola yang sama seperti TimelineIT & UndanganKita.
// ============================================================

/** Host dari connection string (untuk sanitasi kandidat di bawah). */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    const m = url.match(/@([^/:?]+)/);
    return m ? m[1] : "";
  }
}

/**
 * Resolusi connection string Neon, urutan prioritas:
 *  1. DATABASE_URL
 *  2. Env berprefiks integrasi Vercel-Neon: saat Neon dihubungkan
 *     lewat integrasi Vercel, Vercel membuat env TERKUNCI bernama
 *     <PREFIX>_DATABASE_URL (mis. UNDANGANKITA_DATABASE_URL) —
 *     tidak ada DATABASE_URL polos dan nilainya tidak bisa diedit.
 *     Pindai semua kunci berakhiran _DATABASE_URL kecuali varian
 *     _DATABASE_URL_UNPOOLED; urutkan nama, ambil yang pertama.
 *  3. NEON_DATABASE_URL
 *  4. POSTGRES_URL
 * Sanitasi host: integrasi Supabase lama juga menyuntik POSTGRES_URL
 * berisi string pooler Supabase. Bila string itu dipakai sebagai URL
 * Neon, driver Neon gagal total (ENOTFOUND api.pooler.supabase.com)
 * dan semua endpoint data 500. Jadi kandidat ber-host supabase.com
 * dilewati selama masih ada kandidat lain; bila SEMUA kandidat
 * Supabase, kandidat pertama tetap dipakai (perilaku lama).
 */
function resolveDatabaseUrl(): string {
  const candidates: string[] = [];
  const push = (v?: string) => {
    if (v && !candidates.includes(v)) candidates.push(v);
  };

  push(process.env.DATABASE_URL);
  const prefixedKeys = Object.keys(process.env)
    .filter((k) => k.endsWith("_DATABASE_URL") && !k.endsWith("_DATABASE_URL_UNPOOLED"))
    .sort();
  for (const k of prefixedKeys) push(process.env[k]);
  push(process.env.NEON_DATABASE_URL);
  push(process.env.POSTGRES_URL);

  if (candidates.length === 0) return "";
  const nonSupabase = candidates.find((c) => !hostOf(c).includes("supabase.com"));
  return nonSupabase ?? candidates[0];
}

const DATABASE_URL = resolveDatabaseUrl();
export const USING_NEON = Boolean(DATABASE_URL);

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
  // Dataset contoh organik terbaru (persona + project + log eksekusi).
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

// ---------- Backend: Neon Postgres ----------
let neonTableReady: Promise<void> | null = null;

function neonSql() {
  return neon(DATABASE_URL);
}

async function neonEnsureTable(): Promise<void> {
  if (!neonTableReady) {
    neonTableReady = (async () => {
      await neonSql().query(
        "create table if not exists app_state (id int primary key, state jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now())"
      );
    })();
  }
  await neonTableReady;
}

async function neonLoad(): Promise<AppState | null> {
  await neonEnsureTable();
  const rows: any = await neonSql().query("select state from app_state where id=1");
  if (!rows || rows.length === 0) return null;
  const s = rows[0].state;
  return (typeof s === "string" ? JSON.parse(s) : s) as AppState;
}

async function neonSave(state: AppState): Promise<void> {
  await neonEnsureTable();
  await neonSql().query(
    "insert into app_state (id, state, updated_at) values (1, $1::jsonb, now()) on conflict (id) do update set state=excluded.state, updated_at=now()",
    [JSON.stringify(state)]
  );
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
  if (USING_NEON) {
    state = await neonLoad(); // throw bila gagal — anti split-brain
    if (!state && USING_SUPABASE) {
      // Impor SATU KALI: Neon belum punya baris app_state, tetapi
      // Supabase terkonfigurasi -> pindahkan state live apa adanya.
      // Baris Neon yang sudah terisi TIDAK pernah ditimpa impor ini.
      const dariSupabase = await supabaseLoad();
      if (dariSupabase) {
        await neonSave(dariSupabase);
        console.log("[store] State diimpor satu kali dari Supabase ke Neon (baris app_state dibuat di Neon).");
        state = dariSupabase;
      }
    }
  } else if (USING_SUPABASE) {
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
  if (USING_NEON) {
    await neonSave(state);
  } else if (USING_SUPABASE) {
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
