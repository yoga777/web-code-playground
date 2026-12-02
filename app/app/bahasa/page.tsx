"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LANGUAGES } from "@/lib/catalog";

export default function BahasaPage() {
  const router = useRouter();
  const [enabled, setEnabled] = useState<string[] | null>(null);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => setEnabled((d.languages || []).filter((l: any) => l.enabled).map((l: any) => l.id)))
      .catch(() => setEnabled(LANGUAGES.map((l) => l.id)));
  }, []);

  async function pilih(id: string) {
    setBusy(id);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: id }),
    });
    if (res.ok) {
      const d = await res.json();
      router.push(`/editor/${d.project.id}`);
    } else {
      setBusy("");
      alert("Gagal membuat project. Coba lagi.");
    }
  }

  const tampil = LANGUAGES.filter((l) => !enabled || enabled.includes(l.id));
  const populer = tampil.filter((l) => l.popular);
  const lainnya = tampil.filter((l) => !l.popular);

  function Kartu({ l }: { l: (typeof LANGUAGES)[number] }) {
    return (
      <button className="lang-card" onClick={() => pilih(l.id)} disabled={busy === l.id}>
        <span className="big">{l.icon}</span>
        <b>{l.name}</b>
        <br />
        <span style={{ fontSize: 13, color: "var(--muted)" }}>
          {busy === l.id ? "Membuat…" : l.runnable ? "Bisa dijalankan" : "Mode editor"}
        </span>
      </button>
    );
  }

  return (
    <main className="wrap">
      <h1 style={{ fontSize: 24, marginTop: 26 }}>Pilih bahasa pemrogramanmu untuk memulai</h1>
      <h2 style={{ fontSize: 17, color: "var(--muted)" }}>Paling populer</h2>
      <div className="lang-grid">
        {populer.map((l) => (
          <Kartu key={l.id} l={l} />
        ))}
      </div>
      <h2 style={{ fontSize: 17, color: "var(--muted)" }}>Semua bahasa</h2>
      <div className="lang-grid">
        {lainnya.map((l) => (
          <Kartu key={l.id} l={l} />
        ))}
      </div>
      <p style={{ color: "var(--muted)", fontSize: 14 }}>
        Project baru langsung tersimpan di server sebagai milikmu (termasuk sebagai tamu) dan muncul di tab
        “Coding saya”. Bahasa bertanda “Mode editor” bisa ditulis & disimpan, tetapi belum bisa dijalankan di browser.
      </p>
    </main>
  );
}
