"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function masuk(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(d.error || "Gagal masuk.");
      return;
    }
    // Hormati ?next= (mis. dari ajakan "Masuk untuk menyukai") — hanya path internal.
    const next = new URLSearchParams(window.location.search).get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      router.push(next);
    } else {
      router.push(d.user.role === "admin" ? "/admin" : "/dashboard");
    }
  }

  return (
    <main className="wrap">
      <div className="auth-box">
        <h1>Masuk</h1>
        <p className="sub">Selamat datang kembali di Web Code Playground.</p>
        {error && <div className="error-box">{error}</div>}
        <form onSubmit={masuk}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" />
          </div>
          <div className="field">
            <label htmlFor="password">Kata sandi</label>
            <input id="password" className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
            {busy ? "Memproses…" : "Masuk"}
          </button>
        </form>
        <p style={{ fontSize: 14, color: "var(--muted)", marginTop: 16 }}>
          Belum punya akun? <Link href="/register">Daftar gratis</Link>
        </p>
        <div className="demo-box">
          <b>Akun demo</b> (untuk mencoba):<br />
          Admin — admin@demo.id / admin123<br />
          Pengguna — user@demo.id / user123
        </div>
      </div>
    </main>
  );
}
