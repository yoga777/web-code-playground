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

export function loadTheme(): ThemePrefs {
  if (typeof window === "undefined") return { ...DEFAULT_THEME };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULT_THEME, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_THEME };
}

export function applyTheme(prefs: ThemePrefs) {
  if (typeof window === "undefined") return;
  const html = document.documentElement;
  html.dataset.accent = prefs.accent;
  let resolved = prefs.mode;
  if (prefs.mode === "sistem") {
    resolved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "gelap" : "terang";
  }
  html.dataset.resolved = resolved;
  html.dataset.mode = prefs.mode;
}

export function saveTheme(prefs: ThemePrefs, syncServer = true) {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {}
  applyTheme(prefs);
  if (syncServer) {
    fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: prefs }),
    }).catch(() => {});
  }
  window.dispatchEvent(new CustomEvent("wcp-theme-change", { detail: prefs }));
}

/** Skrip kecil yang dijalankan sebelum paint (di layout) agar tidak berkedip. */
export const THEME_INIT_SCRIPT = `
try {
  var raw = localStorage.getItem("wcp-theme");
  var prefs = raw ? JSON.parse(raw) : { mode: "sistem", accent: "biru" };
  var resolved = prefs.mode;
  if (prefs.mode === "sistem") resolved = window.matchMedia("(prefers-color-scheme: dark)").matches ? "gelap" : "terang";
  document.documentElement.dataset.accent = prefs.accent || "biru";
  document.documentElement.dataset.resolved = resolved;
} catch (e) {}
`;
