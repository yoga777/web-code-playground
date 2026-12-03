"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Editor, { type EditorProject } from "@/components/Editor";
import { IconEye, IconHeartFilled, IconAlert, IconArrowLeft } from "@/components/icons";

export default function PublicPage() {
  const params = useParams<{ slug: string }>();
  const [project, setProject] = useState<EditorProject | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/p/${params.slug}`)
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).error || "Gagal memuat project.");
        return r.json();
      })
      .then((d) => setProject(d.project))
      .catch((e) => setError(e.message));
  }, [params.slug]);

  if (error) {
    return (
      <main className="wrap">
        <div className="empty">
          <p><span className="ic" style={{ verticalAlign: "-4px" }}><IconAlert /></span> {error}</p>
          <a href="/" className="btn">
            <span className="ic"><IconArrowLeft /></span> Kembali ke daftar
          </a>
        </div>
      </main>
    );
  }
  if (!project) return <div className="empty">Memuat code…</div>;
  return (
    <div>
      <div className="wrap" style={{ paddingTop: 12, paddingBottom: 4 }}>
        <p style={{ color: "var(--muted)", fontSize: 14, margin: 0 }}>
          Dibuat oleh <b>{project.ownerName}</b> ·{" "}
          <span className="num">
            <span className="ic"><IconEye /></span>
            {project.views} dilihat
          </span>{" "}
          ·{" "}
          <span className="num">
            <span className="ic"><IconHeartFilled /></span>
            {project.likes} suka
          </span>
          {project.mine ? " · Ini project Anda — silakan edit langsung." : " · Mode lihat — pakai menu Lainnya → Duplikat/Fork untuk menyalin & mengedit."}
        </p>
      </div>
      <Editor project={project} readOnly={!project.mine} />
    </div>
  );
}
