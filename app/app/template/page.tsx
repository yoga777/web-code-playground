"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TEMPLATES, LANGUAGES } from "@/lib/catalog";

export default function TemplatePage() {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function pakai(id: string) {
    setBusy(id);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: id }),
    });
    if (res.ok) {
      const d = await res.json();
      router.push(`/editor/${d.project.id}`);
    } else {
      setBusy("");
      alert("Gagal membuat project dari template.");
    }
  }

  return (
    <main className="wrap">
      <h1 style={{ fontSize: 24, marginTop: 26 }}>Template Siap Pakai</h1>
      <p style={{ color: "var(--muted)" }}>
        Pilih template, langsung dapat project berisi contoh yang sudah berjalan — tinggal ubah sesukamu. Semuanya gratis.
      </p>
      <div className="grid">
        {TEMPLATES.map((t) => {
          const def = LANGUAGES.find((l) => l.id === t.language);
          return (
            <div className="card" key={t.id}>
              <h3>
                {def?.icon} {t.name}
              </h3>
              <p>{t.desc}</p>
              <p>
                <span className="badge">{def?.name}</span>{" "}
                <span className="badge">{def?.runnable ? "Bisa dijalankan" : "Mode editor"}</span>
              </p>
              <button className="btn btn-primary" onClick={() => pakai(t.id)} disabled={busy === t.id}>
                {busy === t.id ? "Membuat…" : "Pakai Template Ini"}
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
}
