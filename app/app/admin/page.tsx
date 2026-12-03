"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { IconEye, IconHeartFilled, IconLock } from "@/components/icons";

export default function AdminPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin")
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).error || "Gagal memuat.");
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  async function patch(body: any) {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const d = await res.json();
      setData((prev: any) => ({ ...prev, languages: d.languages, settings: d.settings }));
    }
  }

  if (error) {
    return (
      <main className="wrap">
        <div className="empty">
          <p><span className="ic" style={{ verticalAlign: "-4px" }}><IconLock /></span> {error}</p>
          <p style={{ fontSize: 14 }}>Halaman ini hanya untuk admin. Masuk dengan akun admin@demo.id.</p>
          <Link href="/login" className="btn btn-primary">Masuk sebagai Admin</Link>
        </div>
      </main>
    );
  }
  if (!data) return <main className="wrap"><div className="empty">Memuat panel admin…</div></main>;

  return (
    <main className="wrap">
      <h1 className="page-title">Panel Admin</h1>
      <div className="stat-cards">
        <div className="stat-card"><div className="num">{data.totals.users}</div><div className="lbl">Pengguna terdaftar</div></div>
        <div className="stat-card"><div className="num">{data.totals.guests}</div><div className="lbl">Sesi tamu</div></div>
        <div className="stat-card"><div className="num">{data.totals.projects}</div><div className="lbl">Total project</div></div>
        <div className="stat-card"><div className="num">{data.totals.executions}</div><div className="lbl">Total eksekusi</div></div>
        <div className="stat-card"><div className="num">{data.totals.views}</div><div className="lbl">Total dilihat</div></div>
        <div className="stat-card"><div className="num">{data.totals.likes}</div><div className="lbl">Total suka</div></div>
      </div>

      <h2 className="section-title">Pengaturan</h2>
      <div className="card">
        <label style={{ display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={data.settings.maintenance}
            onChange={(e) => patch({ maintenance: e.target.checked })}
          />
          Mode pemeliharaan (maintenance) — tampilkan pemberitahuan di halaman utama
        </label>
      </div>

      <h2 className="section-title">Bahasa (aktif / nonaktif)</h2>
      <div className="card">
        {data.languages.map((l: any) => (
          <label key={l.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 0", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={l.enabled}
              onChange={(e) => patch({ languageId: l.id, enabled: e.target.checked })}
            />
            <span className="ic" aria-hidden="true">{l.icon}</span> {l.name}
            <span className="badge">{l.runnable ? "Bisa dijalankan" : "Mode editor"}</span>
          </label>
        ))}
      </div>

      <h2 className="section-title">Pengguna</h2>
      <div className="card" style={{ overflowX: "auto" }}>
        <table className="sql-table" style={{ margin: 0 }}>
          <thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Project</th><th>Bergabung</th></tr></thead>
          <tbody>
            {data.users.map((u: any) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.projectCount}</td>
                <td>{new Date(u.createdAt).toLocaleDateString("id-ID")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="section-title">Project terbaru (semua pengguna)</h2>
      {data.projects.map((p: any) => (
        <Link key={p.id} href={`/p/${p.slug}`} className="code-row">
          <span>
            <span className="title">{p.title}</span>
            <br />
            <span className="meta">oleh {p.ownerName} · {p.language} · {p.visibility}</span>
          </span>
          <span className="nums">
            <span className="num">
              <span className="ic"><IconEye /></span>
              {p.views}
            </span>
            <span className="num">
              <span className="ic"><IconHeartFilled /></span>
              {p.likes}
            </span>
          </span>
        </Link>
      ))}
    </main>
  );
}
