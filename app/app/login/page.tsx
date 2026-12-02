"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import GoogleButton from "@/components/GoogleButton";

/** Pesan ramah untuk kegagalan login Google (dari ?error= di URL). */
const PESAN_ERROR_GOOGLE: Record<string, string> = {
  google_belum_dikonfigurasi: "Login Google belum dikonfigurasi admin.",
  google_state: "Sesi login Google tidak valid atau sudah kedaluwarsa. Silakan coba lagi.",
  google_gagal: "Login Google gagal. Silakan coba lagi, atau masuk dengan email dan kata sandi.",
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleHref, setGoogleHref] = useState("/api/auth/google");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    if (err && PESAN_ERROR_GOOGLE[err]) setError(PESAN_ERROR_GOOGLE[err]);
    // Teruskan ?next= ke alur Google juga — hanya path internal.
    const next = params.get("next");
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      setGoogleHref(`/api/auth/google?next=${encodeURIComponent(next)}`);
    }
  }, []);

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
        <GoogleButton href={googleHref} />
        <div className="auth-divider">atau</div>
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
