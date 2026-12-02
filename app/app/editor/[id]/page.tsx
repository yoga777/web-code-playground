"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Editor, { type EditorProject } from "@/components/Editor";

export default function EditorPage() {
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<EditorProject | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/projects/${params.id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).error || "Gagal memuat project.");
        return r.json();
      })
      .then((d) => setProject(d.project))
      .catch((e) => setError(e.message));
  }, [params.id]);

  if (error) {
    return (
      <main className="wrap">
        <div className="empty">
          <p>❌ {error}</p>
          <a href="/" className="btn">
            <span className="ic" aria-hidden="true">←</span> Kembali ke daftar
          </a>
        </div>
      </main>
    );
  }
  if (!project) return <div className="empty">Memuat editor…</div>;
  return <Editor project={project} readOnly={!project.mine} />;
}
