"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { loadTheme, saveTheme, applyTheme, EDITOR_THEMES } from "@/lib/themeClient";
import type { ThemePrefs } from "@/lib/types";

interface MeUser {
  id: string;
  name: string;
  email: string;
  role: string;
  theme: ThemePrefs;
}

export default function Header() {
  const [user, setUser] = useState<MeUser | null>(null);
  const [theme, setTheme] = useState<ThemePrefs | null>(null);
  const [open, setOpen] = useState(false);
  const popRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const local = loadTheme();
    setTheme(local);
    applyTheme(local);
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setUser(d.user);
          // Tema per akun menang bila berbeda dari lokal
          if (d.user.theme && JSON.stringify(d.user.theme) !== JSON.stringify(local)) {
            setTheme(d.user.theme);
            try {
              localStorage.setItem("wcp-theme", JSON.stringify(d.user.theme));
            } catch {}
            applyTheme(d.user.theme);
          }
        }
      })
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (popRef.current && !popRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  function update(patch: Partial<ThemePrefs>) {
    if (!theme) return;
    const next = { ...theme, ...patch };
    setTheme(next);
    saveTheme(next);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    router.push("/");
    router.refresh();
  }

  const loggedIn = user && user.role !== "guest";
  if (pathname?.startsWith("/editor")) return null; // editor punya topbar sendiri

  return (
    <header className="site-header">
      <div className="inner">
        <Link href="/" className="logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/favicon.svg" alt="Logo Web Code Playground" />
          <span className="name">Web Code Playground</span>
        </Link>
        <nav className="main-nav">
          <Link href="/">Daftar</Link>
          <Link href="/template">Template</Link>
          <Link href="/?tab=mine">Coding Saya</Link>
          {loggedIn && <Link href="/dashboard">Dashboard</Link>}
          {user?.role === "admin" && <Link href="/admin">Admin</Link>}
        </nav>
        <div className="header-right">
          <div className="theme-panel" ref={popRef}>
            <button className="btn btn-small" onClick={() => setOpen(!open)} aria-label="Ganti tema">
              🎨 Tema
            </button>
            {open && theme && (
              <div className="theme-pop">
                <label>Mode tampilan</label>
                <select
                  className="select"
                  value={theme.mode}
                  onChange={(e) => update({ mode: e.target.value as ThemePrefs["mode"] })}
                >
                  <option value="sistem">Ikuti sistem</option>
                  <option value="terang">Terang</option>
                  <option value="gelap">Gelap</option>
                </select>
                <label>Warna aksen</label>
                <div className="accent-dots">
                  <button style={{ background: "#2563EB" }} className={theme.accent === "biru" ? "active" : ""} onClick={() => update({ accent: "biru" })} aria-label="Biru" />
                  <button style={{ background: "#7C3AED" }} className={theme.accent === "ungu" ? "active" : ""} onClick={() => update({ accent: "ungu" })} aria-label="Ungu" />
                  <button style={{ background: "#059669" }} className={theme.accent === "hijau" ? "active" : ""} onClick={() => update({ accent: "hijau" })} aria-label="Hijau" />
                </div>
                <label>Tema editor</label>
                <select
                  className="select"
                  value={theme.editorTheme}
                  onChange={(e) => update({ editorTheme: e.target.value })}
                >
                  {EDITOR_THEMES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          {loggedIn ? (
            <>
              <span className="user-chip">Halo, {user.name}</span>
              <button className="btn btn-small" onClick={logout}>
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-small">
                Masuk
              </Link>
              <Link href="/register" className="btn btn-small btn-primary">
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
