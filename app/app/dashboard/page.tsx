"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { IconEye, IconHeartFilled } from "@/components/icons";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard")
      .then(async (r) => {
        if (!r.ok) throw new Error("Gagal memuat dashboard.");
        return r.json();
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <main className="wrap"><div className="empty">{error}</div></main>;
  if (!data) return <main className="wrap"><div className="empty">Memuat dashboard…</div></main>;

  const max = Math.max(1, ...data.chart7d.map((d: any) => d.count));

  return (
    <main className="wrap">
      <h1 className="page-title">Dashboard Saya</h1>
      <p style={{ color: "var(--muted)" }}>
        Halo, <b>{data.user.name}</b>
        {data.user.role === "guest" && " — kamu sedang sebagai tamu. Project tamu tetap tersimpan di server pada browser ini; daftar akun agar tersimpan permanen atas namamu."}
      </p>

      <div className="stat-cards">
        <div className="stat-card"><div className="num">{data.totalProjects}</div><div className="lbl">Project saya</div></div>
        <div className="stat-card"><div className="num">{data.totalExecutions}</div><div className="lbl">Kali menjalankan kode</div></div>
        <div className="stat-card"><div className="num">{data.totalViews}</div><div className="lbl">Dilihat (project saya)</div></div>
        <div className="stat-card"><div className="num">{data.totalLikes}</div><div className="lbl">Suka (project saya)</div></div>
      </div>

      <h2 className="section-title">Aktivitas menjalankan kode — 7 hari terakhir</h2>
      <div className="card">
        <div className="chart">
          {data.chart7d.map((d: any) => (
            <div className="bar-wrap" key={d.date}>
              <span style={{ fontSize: 12 }}>{d.count}</span>
              <div className="bar" style={{ height: `${(d.count / max) * 80}px` }} />
              <span className="bar-lbl">{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      <h2 className="section-title">Project terbaru saya</h2>
      {data.recentProjects.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>
          Belum ada project. <Link href="/bahasa">Buat code pertama →</Link>
        </p>
      ) : (
        data.recentProjects.map((p: any) => (
          <Link key={p.id} href={`/editor/${p.id}`} className="code-row">
            <span>
              <span className="title">{p.title}</span>
              <br />
              <span className="meta">{new Date(p.updatedAt).toLocaleDateString("id-ID")} · {p.visibility}</span>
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
        ))
      )}

      <h2 className="section-title">Batas penggunaan (semua gratis)</h2>
      <div className="card">
        <p style={{ margin: 0 }}>
          Project tanpa batas · 1.000 eksekusi/hari · Timeout 30 detik · Semua fitur terbuka untuk semua pengguna,
          termasuk tamu. Tidak ada paket premium.
        </p>
      </div>
    </main>
  );
}
