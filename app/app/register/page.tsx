"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import GoogleButton from "@/components/GoogleButton";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function daftar(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const d = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(d.error || "Gagal mendaftar.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className="wrap">
      <div className="auth-box">
        <h1>Daftar Gratis</h1>
        <p className="sub">Semua fitur gratis — tanpa paket premium, tanpa kartu kredit.</p>
        {error && <div className="error-box">{error}</div>}
        <GoogleButton />
        <div className="auth-divider">atau</div>
        <form onSubmit={daftar}>
          <div className="field">
            <label htmlFor="name">Nama</label>
            <input id="name" className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama kamu" />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" />
          </div>
          <div className="field">
            <label htmlFor="password">Kata sandi</label>
            <input id="password" className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" />
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }} disabled={busy}>
            {busy ? "Memproses…" : "Daftar"}
          </button>
        </form>
        <p style={{ fontSize: 14, color: "var(--muted)", marginTop: 16 }}>
          Sudah punya akun? <Link href="/login">Masuk</Link>
        </p>
      </div>
    </main>
  );
}
