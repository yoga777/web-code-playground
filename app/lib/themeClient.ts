"use client";
import type { ThemePrefs } from "./types";
import { DEFAULT_THEME } from "./types";

const KEY = "wcp-theme";

export const EDITOR_THEMES = [
  "default",
  "eclipse",
  "idea",
  "mdn-like",
  "dracula",
  "monokai",
  "material",
  "night",
  "blackboard",
  "cobalt",
];

/**
 * Normalisasi preferensi tema dari bentuk apa pun (termasuk skema lama
 * { mode: "sistem", accent: ... }) menjadi skema baru { mode, editorTheme }.
 * Mode lama "sistem" diselesaikan SEKALI mengikuti prefers-color-scheme
 * menjadi "gelap"/"terang" eksplisit; warna aksen lama dibuang.
 */
export function normalizeTheme(raw: unknown): ThemePrefs {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  let mode: ThemePrefs["mode"];
  if (r.mode === "terang" || r.mode === "gelap") {
    mode = r.mode;
  } else if (r.mode === "sistem") {
    mode =
      typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "gelap"
        : "terang";
  } else {
    mode = DEFAULT_THEME.mode;
  }
  return {
    mode,
    editorTheme: typeof r.editorTheme === "string" && r.editorTheme ? r.editorTheme : DEFAULT_THEME.editorTheme,
  };
}

export function loadTheme(): ThemePrefs {
  if (typeof window === "undefined") return { ...DEFAULT_THEME };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalizeTheme(JSON.parse(raw));
  } catch {}
  return { ...DEFAULT_THEME };
}

export function applyTheme(prefs: ThemePrefs) {
  if (typeof window === "undefined") return;
  const html = document.documentElement;
  delete html.dataset.accent;
  delete html.dataset.mode;
  html.dataset.resolved = prefs.mode;
}

export function saveTheme(prefs: ThemePrefs, syncServer = true) {
  const clean = normalizeTheme(prefs);
  try {
    localStorage.setItem(KEY, JSON.stringify(clean));
  } catch {}
  applyTheme(clean);
  if (syncServer) {
    fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: clean }),
    }).catch(() => {});
  }
  window.dispatchEvent(new CustomEvent("wcp-theme-change", { detail: clean }));
}

/** Skrip kecil yang dijalankan sebelum paint (di layout) agar tidak berkedip. */
export const THEME_INIT_SCRIPT = `
try {
  var raw = localStorage.getItem("wcp-theme");
  var prefs = raw ? JSON.parse(raw) : { mode: "gelap" };
  var resolved = prefs.mode;
  if (resolved === "sistem") resolved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "gelap" : "terang";
  if (resolved !== "terang" && resolved !== "gelap") resolved = "gelap";
  document.documentElement.dataset.resolved = resolved;
} catch (e) {}
`;
