export type Role = "admin" | "user" | "guest";
export type Visibility = "private" | "public" | "unlisted";

export interface ThemePrefs {
  mode: "gelap" | "terang";
  editorTheme: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string; // sha256(salt + password)
  salt: string;
  /** Penyedia login eksternal (mis. "google") untuk akun yang dibuat via OAuth.
   *  Akun seperti ini tidak bisa masuk lewat form kata sandi: passwordHash-nya
   *  adalah hash dari string acak kuat yang tidak pernah dibagikan. */
  provider?: string;
  role: Role;
  theme: ThemePrefs;
  createdAt: string;
}

export interface ProjectFile {
  name: string;
  language: string; // cm mode key: html, css, javascript, python, ...
  content: string;
}

export interface Project {
  id: string;
  slug: string;
  ownerId: string;
  title: string;
  language: string; // language id, mis. "website" | "python"
  files: ProjectFile[];
  visibility: Visibility;
  views: number;
  likedBy: string[]; // userId
  isExample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Execution {
  id: string;
  userId: string;
  projectId?: string | null;
  language: string;
  status: "ok" | "error";
  durationMs: number;
  createdAt: string;
}

export interface LanguageConfig {
  id: string;
  name: string;
  icon: string; // teks pendek untuk ikon bahasa
  color: string;
  enabled: boolean;
  runnable: boolean;
  /** Jalur eksekusi: "browser" atau "server" (lewat /api/run). */
  execution?: "browser" | "server";
  popular?: boolean;
}

export interface AppState {
  users: User[];
  projects: Project[];
  executions: Execution[];
  languages: LanguageConfig[];
  settings: { maintenance: boolean };
  seq: number;
  /** Versi dataset seed; state lama tanpa field ini dianggap versi 1. */
  seedVersion?: number;
}

export const DEFAULT_THEME: ThemePrefs = {
  mode: "gelap",
  editorTheme: "default",
};
