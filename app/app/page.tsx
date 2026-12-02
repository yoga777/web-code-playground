"use client";
import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LANGUAGES } from "@/lib/catalog";

interface Row {
  id: string;
  slug: string;
  title: string;
  language: string;
  views: number;
  likes: number;
  liked: boolean;
  ownerName: string;
  mine: boolean;
  isExample: boolean;
  visibility: string;
  updatedAt: string;
}

function DaftarIsi() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [tab, setTab] = useState(searchParams.get("tab") === "mine" ? "mine" : "trending");
  const [q, setQ] = useState("");
  const [lang, setLang] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Row[]>([]);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [maintenance, setMaintenance] = useState(false);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(true);
  const [me, setMe] = useState<{ role: string } | null>(null);
  const [likePrompt, setLikePrompt] = useState(false);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => setMe(d.user ? { role: d.user.role } : null))
      .catch(() => {});
  }, []);

  // Pulihkan tab/filter/scroll dari sessionStorage (nyaman saat Back dari editor)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("wcp-list");
      if (saved) {
        const s = JSON.parse(saved);
        if (!searchParams.get("tab")) setTab(s.tab || "trending");
        setQ(s.q || "");
        setLang(s.lang || "");
        setPage(s.page || 1);
        requestAnimationFrame(() => {
          setTimeout(() => window.scrollTo(0, s.scroll || 0), 80);
        });
      }
    } catch {}
    setRestoring(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (restoring) return;
    try {
      sessionStorage.setItem("wcp-list", JSON.stringify({ tab, q, lang, page, scroll: window.scrollY }));
    } catch {}
  }, [tab, q, lang, page, restoring]);

  useEffect(() => {
    function onScroll() {
      try {
        const raw = sessionStorage.getItem("wcp-list");
        const s = raw ? JSON.parse(raw) : {};
        s.scroll = window.scrollY;
        sessionStorage.setItem("wcp-list", JSON.stringify(s));
      } catch {}
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const muat = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ tab, q, lang, page: String(page) });
    const res = await fetch(`/api/projects?${params}`);
    const d = await res.json();
    setRows(d.projects || []);
    setPages(d.pages || 1);
    setTotal(d.total || 0);
    setLoading(false);
  }, [tab, q, lang, page]);

  useEffect(() => {
    if (!restoring) muat();
  }, [muat, restoring]);

  // Strip statistik sudah tidak ditampilkan di landing; /api/stats hanya
  // dipakai untuk info pemeliharaan (endpoint tetap dipakai dashboard/admin).
  const cekMaintenance = useCallback(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => setMaintenance(!!d.maintenance))
      .catch(() => {});
  }, []);

  useEffect(() => {
    cekMaintenance();
    const t = setInterval(cekMaintenance, 30000);
    return () => clearInterval(t);
  }, [cekMaintenance]);

  async function like(e: React.MouseEvent, row: Row) {
    e.preventDefault();
    e.stopPropagation();
    // Like wajib login — tamu/belum login tidak mengubah angka sama sekali.
    if (!me || me.role === "guest") {
      setLikePrompt(true);
      return;
    }
    // Optimistic: angka & hati pada baris berubah SEKETIKA, rollback bila gagal.
    const delta = row.liked ? -1 : 1;
    const prevRow = row;
    setRows((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, likes: r.likes + delta, liked: !r.liked } : r))
    );
    try {
      const res = await fetch(`/api/projects/${row.id}/like`, { method: "POST" });
      if (res.status === 401) {
        // Sesi ternyata tamu/kedaluwarsa — kembalikan tampilan & ajak masuk.
        setRows((prev) => prev.map((r) => (r.id === row.id ? prevRow : r)));
        setLikePrompt(true);
        return;
      }
      if (!res.ok) throw new Error("gagal");
      const d = await res.json();
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, likes: d.likes, liked: d.liked } : r)));
    } catch {
      setRows((prev) => prev.map((r) => (r.id === row.id ? prevRow : r)));
    }
  }

  function buka(row: Row) {
    router.push(row.mine ? `/editor/${row.id}` : `/p/${row.slug}`);
  }

  return (
    <main className="wrap">
      <section className="hero enter">
        <div className="hero-grid">
          <div className="hero-copy">
            <h1>Tulis & Jalankan Kode, Langsung di Browser 🚀</h1>
            <p>
              Playground kode gratis untuk pemula: HTML, CSS, JavaScript, Python, dan SQL bisa dijalankan langsung.
              Tanpa instal, tanpa biaya — semua fitur gratis.
            </p>
            <Link href="/bahasa" className="btn btn-primary btn-lg">
              <span className="ic" aria-hidden="true">+</span> Code Baru
            </Link>
            {maintenance && (
              <div className="notice" style={{ marginTop: 16, borderRadius: 10 }}>
                🔧 Situs sedang dalam pemeliharaan. Beberapa fitur mungkin terbatas.
              </div>
            )}
          </div>
          <div className="code-window enter enter-1" aria-hidden="true">
            <div className="cw-head">
              <span className="cw-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="cw-tab">main.py</span>
              <span className="cw-lang">Python</span>
            </div>
            <pre className="cw-body">
              <code>
                <span className="tk-com"># Tekan ▶ Jalankan, hasilnya langsung tampil</span>
                {"\n"}
                nama = <span className="tk-str">"Dunia"</span>
                {"\n"}
                <span className="tk-fn">print</span>(<span className="tk-str">{'f"Halo, {nama}!"'}</span>)
                {"\n\n"}
                <span className="tk-kw">for</span> i <span className="tk-kw">in</span>{" "}
                <span className="tk-fn">range</span>(<span className="tk-num">1</span>,{" "}
                <span className="tk-num">4</span>):
                {"\n    "}
                <span className="tk-fn">print</span>(<span className="tk-str">"Angka"</span>, i)
              </code>
            </pre>
            <div className="cw-out">
              <span className="cw-out-lbl">Hasil</span>
              <span className="cw-out-text">Halo, Dunia!</span>
            </div>
          </div>
        </div>
      </section>

      <div className="chips-block enter enter-1">
        <span className="kicker">Bisa dijalankan langsung</span>
        <div className="lang-chips">
          {LANGUAGES.filter((l) => l.runnable).map((l) => (
            <button
              key={l.id}
              className={`chip ${lang === l.id ? "active" : ""}`}
              onClick={() => {
                setLang(lang === l.id ? "" : l.id);
                setPage(1);
              }}
              aria-pressed={lang === l.id}
              title={`Filter daftar: ${l.name}`}
            >
              <span className="chip-ic" style={{ background: l.color }} aria-hidden="true">
                {l.icon}
              </span>
              {l.name}
            </button>
          ))}
        </div>
      </div>

      <div className="list-head enter enter-2">
        <span className="kicker">Jelajahi Code</span>
        <h2 className="section-title">Code publik dari komunitas</h2>
      </div>

      <div className="toolbar-row enter enter-1">
        <input
          className="input"
          placeholder="Tulis kata kunci di sini"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          aria-label="Cari code"
        />
        <select
          className="select"
          value={lang}
          onChange={(e) => {
            setLang(e.target.value);
            setPage(1);
          }}
          aria-label="Filter bahasa"
        >
          <option value="">Semua bahasa</option>
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      <div className="tabs enter enter-2" role="tablist">
        <button className={tab === "trending" ? "active" : ""} onClick={() => { setTab("trending"); setPage(1); }}>
          <span className="ic" aria-hidden="true">🔥</span> Trending
        </button>
        <button className={tab === "terbaru" ? "active" : ""} onClick={() => { setTab("terbaru"); setPage(1); }}>
          <span className="ic" aria-hidden="true">🕒</span> Terbaru
        </button>
        <button className={tab === "mine" ? "active" : ""} onClick={() => { setTab("mine"); setPage(1); }}>
          <span className="ic" aria-hidden="true">👤</span> Coding saya
        </button>
      </div>

      {loading ? (
        <div className="empty">Memuat daftar code…</div>
      ) : rows.length === 0 ? (
        <div className="empty">
          {tab === "mine" ? (
            <>
              <p>Belum ada Code yang kamu buat.</p>
              <Link href="/bahasa" className="btn btn-primary">
                <span className="ic" aria-hidden="true">+</span> Buat Code Pertama
              </Link>
            </>
          ) : (
            <p>Tidak ada code yang cocok dengan pencarian.</p>
          )}
        </div>
      ) : (
        <div>
          {rows.map((row) => {
            const def = LANGUAGES.find((l) => l.id === row.language);
            return (
              <a
                key={row.id}
                href={row.mine ? `/editor/${row.id}` : `/p/${row.slug}`}
                className="code-row"
                onClick={(e) => {
                  e.preventDefault();
                  buka(row);
                }}
              >
                <span className="lang-badge" style={{ background: def?.color || "#666" }}>
                  {def?.icon || "?"}
                </span>
                <span>
                  <span className="title">{row.title}</span>{" "}
                  {row.isExample && <span className="badge badge-example">Contoh bawaan</span>}{" "}
                  {row.mine && <span className="badge">Punya saya</span>}{" "}
                  {tab === "mine" && row.visibility !== "public" && (
                    <span className="badge">
                      <span className="ic" aria-hidden="true">{row.visibility === "private" ? "🔒" : "🔗"}</span>
                      {row.visibility === "private" ? "Privat" : "Unlisted"}
                    </span>
                  )}
                  <br />
                  <span className="meta">
                    {def?.name} · oleh {row.ownerName} · {new Date(row.updatedAt).toLocaleDateString("id-ID")}
                  </span>
                </span>
                <span className="nums">
                  <span className="num" title="Dilihat">
                    <span className="ic" aria-hidden="true">👁</span>
                    {row.views}
                  </span>
                  <button
                    className={`like-btn ${row.liked ? "liked" : ""}`}
                    onClick={(e) => like(e, row)}
                    title="Suka"
                    aria-label="Suka"
                  >
                    <span className="ic" aria-hidden="true">{row.liked ? "❤️" : "🤍"}</span>
                    {row.likes}
                  </button>
                </span>
              </a>
            );
          })}
          <div className="pagination">
            <button className="btn btn-small" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <span className="ic" aria-hidden="true">←</span> Sebelumnya
            </button>
            <span className="page-info">
              Halaman {page} dari {pages} · {total} code
            </span>
            <button className="btn btn-small" disabled={page >= pages} onClick={() => setPage(page + 1)}>
              Berikutnya <span className="ic" aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      {likePrompt && (
        <div className="modal-overlay" onClick={() => setLikePrompt(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h3>
              <span className="ic" aria-hidden="true">❤️</span> Masuk untuk menyukai
            </h3>
            <p>Masuk dulu untuk menyukai code ini. Sukamu akan tersimpan di akunmu dan ikut terhitung di statistik.</p>
            <div className="modal-actions">
              <Link
                href={`/login?next=${encodeURIComponent(typeof window !== "undefined" ? window.location.pathname + window.location.search : "/")}`}
                className="btn btn-primary btn-lg"
              >
                Masuk
              </Link>
              <button className="btn btn-lg" onClick={() => setLikePrompt(false)}>
                Nanti saja
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="site-footer">
        Web Code Playground — gratis untuk semua. Statistik di halaman ini dihitung langsung dari database.
      </footer>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="empty">Memuat…</div>}>
      <DaftarIsi />
    </Suspense>
  );
}
