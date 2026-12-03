"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { loadTheme, saveTheme, applyTheme, normalizeTheme } from "@/lib/themeClient";
import type { ThemePrefs } from "@/lib/types";
import { IconMoon, IconSun } from "@/components/icons";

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
          // Tema per akun menang bila berbeda dari lokal. Nilai skema lama
          // (mode "sistem"/aksen) dinormalisasi sekali lalu disimpan eksplisit.
          if (d.user.theme) {
            const serverTheme = normalizeTheme(d.user.theme);
            const legacy =
              (d.user.theme as any).mode !== serverTheme.mode || "accent" in (d.user.theme as any);
            if (JSON.stringify(serverTheme) !== JSON.stringify(local)) {
              setTheme(serverTheme);
              try {
                localStorage.setItem("wcp-theme", JSON.stringify(serverTheme));
              } catch {}
              applyTheme(serverTheme);
            }
            if (legacy) saveTheme(serverTheme);
          }
        }
      })
      .catch(() => {});
  }, [pathname]);

  function toggleMode() {
    if (!theme) return;
    const next: ThemePrefs = { ...theme, mode: theme.mode === "gelap" ? "terang" : "gelap" };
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
          {theme && (
            <button
              className="btn btn-small"
              onClick={toggleMode}
              aria-label={theme.mode === "gelap" ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
              title={theme.mode === "gelap" ? "Tema gelap — klik untuk terang" : "Tema terang — klik untuk gelap"}
            >
              {theme.mode === "gelap" ? (
                <>
                  <span className="ic"><IconMoon /></span> Gelap
                </>
              ) : (
                <>
                  <span className="ic"><IconSun /></span> Terang
                </>
              )}
            </button>
          )}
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
