"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  buildWebsiteSrcDoc,
  buildJsRunnerSrcDoc,
  transpileTs,
  runPython,
  ringkasErrorPython,
  runSql,
  runJson,
  runServer,
  loadScript,
  loadCss,
  type SqlTable,
} from "./runner";
import { loadTheme, EDITOR_THEMES } from "@/lib/themeClient";
import { languageDef } from "@/lib/catalog";
import { IconPlay, IconSave, IconBook, IconShare, IconCopy, IconGlobe, IconTrash, IconHeart, IconHeartFilled, IconEye, IconChevronDown, IconServer, IconArrowLeft } from "@/components/icons";

export interface EditorProject {
  id: string;
  slug: string;
  title: string;
  language: string;
  files: { name: string; language: string; content: string }[];
  visibility: string;
  views: number;
  likes: number;
  liked: boolean;
  ownerName?: string;
  mine: boolean;
}

const CM_BASE = "https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16";
const CM_SCRIPTS = [
  `${CM_BASE}/codemirror.min.js`,
  `${CM_BASE}/mode/xml/xml.min.js`,
  `${CM_BASE}/mode/css/css.min.js`,
  `${CM_BASE}/mode/javascript/javascript.min.js`,
  `${CM_BASE}/mode/htmlmixed/htmlmixed.min.js`,
  `${CM_BASE}/mode/clike/clike.min.js`,
  `${CM_BASE}/mode/php/php.min.js`,
  `${CM_BASE}/mode/python/python.min.js`,
  `${CM_BASE}/mode/sql/sql.min.js`,
  `${CM_BASE}/mode/go/go.min.js`,
];

function cmMode(lang: string): string {
  switch (lang) {
    case "html": return "htmlmixed";
    case "css": return "css";
    case "javascript": return "javascript";
    case "typescript": return "text/typescript";
    case "python": return "python";
    case "sql": return "text/x-sql";
    case "json": return "application/json";
    case "php": return "php";
    case "c": return "text/x-csrc";
    case "cpp": return "text/x-c++src";
    case "java": return "text/x-java";
    case "go": return "go";
    default: return "text/plain";
  }
}

interface OutputLine { teks: string; error?: boolean }

export default function Editor({ project, readOnly = false }: { project: EditorProject; readOnly?: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState(project.title);
  const [files, setFiles] = useState(project.files);
  const [active, setActive] = useState(0);
  const [visibility, setVisibility] = useState(project.visibility);
  const [saveStatus, setSaveStatus] = useState<"tersimpan" | "menyimpan" | "gagal" | "">("");
  const [cmReady, setCmReady] = useState(false);
  const [editorTheme, setEditorTheme] = useState("default");
  const [appMode, setAppMode] = useState<"gelap" | "terang">("gelap");
  const [showOutput, setShowOutput] = useState(false);
  const [running, setRunning] = useState(false);
  const [srcDoc, setSrcDoc] = useState<string>("");
  const [consoleLines, setConsoleLines] = useState<OutputLine[]>([]);
  const [sqlTables, setSqlTables] = useState<SqlTable[]>([]);
  const [stdin, setStdin] = useState("");
  const [liked, setLiked] = useState(project.liked);
  const [likes, setLikes] = useState(project.likes);
  const [meRole, setMeRole] = useState<string | null>(null);
  const [likePrompt, setLikePrompt] = useState(false);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => setMeRole(d.user ? d.user.role : null))
      .catch(() => {});
  }, []);

  // Mode aplikasi saat ini — untuk permukaan yang harus sadar tema di
  // tingkat konten (teks placeholder pratinjau). Perubahan berikutnya
  // ditangkap listener "wcp-theme-change" di bawah.
  useEffect(() => {
    setAppMode(loadTheme().mode);
  }, []);
  const [outputMode, setOutputMode] = useState<"preview" | "console" | "sql">("preview");

  const cmRef = useRef<any>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const saveTimer = useRef<any>(null);
  const filesRef = useRef(files);
  filesRef.current = files;
  const activeRef = useRef(active);
  activeRef.current = active;

  const langDef = languageDef(project.language);
  const runnable = !!langDef?.runnable;
  const serverRun = langDef?.execution === "server";

  // ---------- CodeMirror ----------
  useEffect(() => {
    loadCss(`${CM_BASE}/codemirror.min.css`);
    EDITOR_THEMES.filter((t) => t !== "default").forEach((t) => loadCss(`${CM_BASE}/theme/${t}.min.css`));
    (async () => {
      for (const src of CM_SCRIPTS) await loadScript(src);
      const CM = (window as any).CodeMirror;
      if (!CM || !textareaRef.current || cmRef.current) return;
      const prefs = loadTheme();
      setEditorTheme(prefs.editorTheme);
      setAppMode(prefs.mode);
      const cm = CM.fromTextArea(textareaRef.current, {
        lineNumbers: true,
        indentUnit: 2,
        tabSize: 2,
        theme: prefs.editorTheme,
        readOnly,
        mode: cmMode(filesRef.current[0]?.language || "text"),
      });
      cm.setValue(filesRef.current[0]?.content || "");
      cmRef.current = cm;
      setCmReady(true);
      cm.on("change", () => {
        const idx = activeRef.current;
        const next = filesRef.current.map((f, i) => (i === idx ? { ...f, content: cm.getValue() } : f));
        filesRef.current = next;
        setFiles(next);
        if (!readOnly) scheduleSave(next);
      });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function onTheme(e: any) {
      const t = e.detail?.editorTheme;
      if (t) {
        setEditorTheme(t);
        cmRef.current?.setOption("theme", t);
      }
      const m = e.detail?.mode;
      if (m === "gelap" || m === "terang") setAppMode(m);
    }
    window.addEventListener("wcp-theme-change", onTheme);
    return () => window.removeEventListener("wcp-theme-change", onTheme);
  }, []);

  function switchFile(idx: number) {
    setActive(idx);
    const cm = cmRef.current;
    if (cm) {
      cm.setValue(filesRef.current[idx]?.content || "");
      cm.setOption("mode", cmMode(filesRef.current[idx]?.language || "text"));
      cm.focus();
    }
  }

  // ---------- Simpan ke DB ----------
  const saveNow = useCallback(
    async (nextFiles = filesRef.current, nextTitle = title, nextVis = visibility) => {
      if (readOnly) return;
      setSaveStatus("menyimpan");
      try {
        const res = await fetch(`/api/projects/${project.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: nextTitle, files: nextFiles, visibility: nextVis }),
        });
        if (!res.ok) throw new Error();
        setSaveStatus("tersimpan");
      } catch {
        setSaveStatus("gagal");
      }
    },
    [project.id, readOnly, title, visibility]
  );

  function scheduleSave(nextFiles: typeof files) {
    setSaveStatus("menyimpan");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveNow(nextFiles);
    }, 1200);
  }

  // ---------- Eksekusi ----------
  async function logExecution(status: "ok" | "error", durationMs: number) {
    fetch("/api/executions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: project.id, language: project.language, status, durationMs }),
    }).catch(() => {});
  }

  async function jalankan() {
    if (!runnable || running) return;
    setRunning(true);
    setShowOutput(true);
    const mulai = performance.now();
    let status: "ok" | "error" = "ok";
    let dicatatServer = false;
    const current = filesRef.current;

    try {
      if (project.language === "website") {
        setOutputMode("preview");
        setSrcDoc(buildWebsiteSrcDoc(current));
      } else if (project.language === "javascript" || project.language === "typescript") {
        setOutputMode("console");
        setConsoleLines([]);
        let code = current[0]?.content || "";
        if (project.language === "typescript") code = await transpileTs(code);
        // Tunggu pesan dari iframe lewat listener di bawah
        (window as any).__wcpDone = null;
        setSrcDoc(buildJsRunnerSrcDoc(code));
        const hasil = await new Promise<"ok" | "error">((resolve) => {
          const batas = setTimeout(() => resolve((window as any).__wcpError ? "error" : "ok"), 4000);
          (window as any).__wcpDone = (err: boolean) => {
            clearTimeout(batas);
            resolve(err ? "error" : "ok");
          };
        });
        status = hasil;
      } else if (project.language === "python") {
        setOutputMode("console");
        setConsoleLines([{ teks: "⏳ Menjalankan Python… (pertama kali agak lama, memuat Pyodide)" }]);
        const res = await runPython(current[0]?.content || "", stdin);
        const lines: OutputLine[] = [];
        if (res.out) lines.push({ teks: res.out.replace(/\n$/, "") });
        if (!res.ok) {
          status = "error";
          lines.push({ teks: ringkasErrorPython(res.error || "Terjadi kesalahan."), error: true });
        }
        if (!lines.length) lines.push({ teks: "(tidak ada keluaran)" });
        setConsoleLines(lines);
      } else if (project.language === "sql") {
        setOutputMode("sql");
        setSqlTables([]);
        const res = await runSql(current[0]?.content || "");
        setSqlTables(res.tables);
        if (!res.tables.length) {
          setOutputMode("console");
          setConsoleLines([{ teks: res.pesan.join("\n") || "Query selesai tanpa hasil." }]);
        }
      } else if (project.language === "json") {
        setOutputMode("console");
        const res = runJson(current[0]?.content || "");
        status = res.ok ? "ok" : "error";
        setConsoleLines([{ teks: res.teks, error: !res.ok }]);
      } else if (serverRun) {
        // Bahasa server (PHP/Java/C/C++/Go): kirim SEMUA file ke /api/run
        // dengan file aktif di urutan pertama. Server mencatat eksekusinya
        // sendiri, jadi logExecution di bawah dilewati untuk jalur ini.
        setOutputMode("console");
        setConsoleLines([{ teks: "⏳ Menjalankan di server…" }]);
        const idxAktif = activeRef.current;
        const urutan = [
          current[idxAktif],
          ...current.filter((_, i) => i !== idxAktif),
        ].filter(Boolean);
        const res = await runServer(
          project.language,
          urutan.map((f) => ({ name: f.name, content: f.content })),
          stdin,
          project.id
        );
        dicatatServer = true;
        const lines: OutputLine[] = [];
        if (res.error) {
          status = "error";
          lines.push({ teks: "❌ " + res.error, error: true });
        } else {
          if (res.stdout) lines.push({ teks: res.stdout.replace(/\n$/, "") });
          if (res.stderr) lines.push({ teks: res.stderr.replace(/\n$/, ""), error: true });
          if (res.status === "timeout") {
            status = "error";
            lines.push({
              teks: "⏱️ Waktu habis — program dihentikan setelah 10 detik.",
              error: true,
            });
          } else if (res.status === "error") {
            status = "error";
            if (!res.stderr && !res.stdout) {
              lines.push({
                teks: `❌ Program berakhir dengan error (kode keluar ${res.exitCode ?? "?"}).`,
                error: true,
              });
            }
          }
          if (!lines.length) lines.push({ teks: "(tidak ada keluaran)" });
        }
        setConsoleLines(lines);
      }
    } catch (e: any) {
      status = "error";
      setOutputMode("console");
      setConsoleLines([{ teks: "❌ " + (e.message || String(e)), error: true }]);
    }

    const durasi = Math.round(performance.now() - mulai);
    if (!dicatatServer) await logExecution(status, durasi);
    setRunning(false);
  }

  // Listener pesan console dari iframe JS runner
  useEffect(() => {
    function onMsg(e: MessageEvent) {
      if (!e.data || e.data.sumber !== "wcp-runner") return;
      if (e.data.tipe === "done") {
        (window as any).__wcpDone?.(!!(window as any).__wcpError);
        (window as any).__wcpError = false;
        return;
      }
      if (e.data.tipe === "error") (window as any).__wcpError = true;
      setConsoleLines((prev) => [...prev, { teks: e.data.teks, error: e.data.tipe === "error" }]);
    }
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  // ---------- Aksi lain ----------
  async function toggleLike() {
    // Like wajib login — tamu/belum login tidak mengubah angka sama sekali.
    if (!meRole || meRole === "guest") {
      setLikePrompt(true);
      return;
    }
    // Optimistic: berubah seketika, rollback bila API gagal.
    const prevLiked = liked;
    const prevLikes = likes;
    setLiked(!liked);
    setLikes(likes + (liked ? -1 : 1));
    try {
      const res = await fetch(`/api/projects/${project.id}/like`, { method: "POST" });
      if (res.status === 401) {
        setLiked(prevLiked);
        setLikes(prevLikes);
        setLikePrompt(true);
        return;
      }
      if (!res.ok) throw new Error("gagal");
      const d = await res.json();
      setLiked(d.liked);
      setLikes(d.likes);
    } catch {
      setLiked(prevLiked);
      setLikes(prevLikes);
    }
  }

  async function bagikan() {
    const url = `${window.location.origin}/p/${project.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      alert("Tautan publik tersalin:\n" + url);
    } catch {
      prompt("Salin tautan ini:", url);
    }
  }

  async function duplikat() {
    const res = await fetch(`/api/projects/${project.id}/duplicate`, { method: "POST" });
    if (res.ok) {
      const d = await res.json();
      router.push(`/editor/${d.project.id}`);
    }
  }

  async function hapus() {
    if (!confirm(`Hapus project "${title}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
    if (res.ok) router.push("/?tab=mine");
  }

  function gantiVisibilitas(v: string) {
    setVisibility(v);
    saveNow(filesRef.current, title, v);
  }

  return (
    <div className="editor-shell">
      <div className="editor-topbar">
        <button className="back-btn" onClick={() => router.back()} aria-label="Kembali" title="Kembali">
          <span className="ic" style={{ width: 22, height: 22 }}><IconArrowLeft /></span>
        </button>
        <Link href="/" className="logo" style={{ flex: "0 0 auto" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/favicon.svg" alt="" width={28} height={28} style={{ borderRadius: 7 }} />
        </Link>
        {readOnly ? (
          <strong style={{ flex: 1, minWidth: 120 }}>{title}</strong>
        ) : (
          <input
            className="title-input"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (saveTimer.current) clearTimeout(saveTimer.current);
              saveTimer.current = setTimeout(() => saveNow(filesRef.current, e.target.value, visibility), 1200);
            }}
            aria-label="Judul project"
          />
        )}
        <span className="badge">{langDef?.name || project.language}</span>
        {!readOnly && (
          <>
            <select
              className="select"
              value={visibility}
              onChange={(e) => gantiVisibilitas(e.target.value)}
              aria-label="Visibilitas"
              title="Publik: tampil di daftar & bisa dibuka siapa saja"
            >
              <option value="public">Publik</option>
              <option value="unlisted">Unlisted</option>
              <option value="private">Privat</option>
            </select>
            <span className="save-status">
              {saveStatus === "menyimpan" && "Menyimpan…"}
              {saveStatus === "tersimpan" && "Tersimpan di server"}
              {saveStatus === "gagal" && "Gagal menyimpan — coba lagi"}
            </span>
          </>
        )}
        <button className="btn btn-small" onClick={toggleLike} aria-label="Suka">
          <span className="ic">{liked ? <IconHeartFilled /> : <IconHeart />}</span> {likes}
        </button>
      </div>

      {likePrompt && (
        <div className="modal-overlay" onClick={() => setLikePrompt(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <h3>
              <span className="ic"><IconHeart /></span> Masuk untuk menyukai
            </h3>
            <p>Masuk dulu untuk menyukai code ini. Sukamu akan tersimpan di akunmu dan ikut terhitung di statistik.</p>
            <div className="modal-actions">
              <Link
                href={`/login?next=${encodeURIComponent(typeof window !== "undefined" ? window.location.pathname : "/")}`}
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

      <div className="editor-topbar" style={{ borderTop: "none", paddingTop: 0 }}>
        <button className="btn btn-run" onClick={jalankan} disabled={!runnable || running}>
          <span className="ic"><IconPlay /></span>{" "}
          {running ? (serverRun ? "Menjalankan di server…" : "Berjalan…") : "Jalankan"}
        </button>
        {!readOnly && (
          <button className="btn" onClick={() => saveNow()}>
            <span className="ic"><IconSave /></span> Simpan
          </button>
        )}
        <Link href="/template" className="btn">
          <span className="ic"><IconBook /></span> Template
        </Link>
        <button className="btn" onClick={bagikan}>
          <span className="ic"><IconShare /></span> Bagikan
        </button>
        <label style={{ fontSize: 13, color: "var(--muted)" }}>
          Tema editor{" "}
          <select
            className="select"
            value={editorTheme}
            onChange={(e) => {
              setEditorTheme(e.target.value);
              cmRef.current?.setOption("theme", e.target.value);
              const prefs = loadTheme();
              import("@/lib/themeClient").then((m) => m.saveTheme({ ...prefs, editorTheme: e.target.value }));
            }}
          >
            {EDITOR_THEMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <details style={{ position: "relative" }}>
          <summary className="btn" style={{ listStyle: "none" }}>
            Lainnya <span className="ic"><IconChevronDown /></span>
          </summary>
          <div
            style={{
              position: "absolute", right: 0, top: "calc(100% + 6px)", zIndex: 40,
              background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 12,
              padding: 8, display: "flex", flexDirection: "column", gap: 6, minWidth: 180,
            }}
          >
            <button className="btn" onClick={duplikat}>
              <span className="ic"><IconCopy /></span> Duplikat / Fork
            </button>
            <Link href={`/p/${project.slug}`} className="btn">
              <span className="ic"><IconGlobe /></span> Buka halaman publik
            </Link>
            {!readOnly && (
              <button className="btn btn-danger" onClick={hapus}>
                <span className="ic"><IconTrash /></span> Hapus project
              </button>
            )}
          </div>
        </details>
      </div>

      {serverRun && (
        <div className="notice" style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span className="ic"><IconServer /></span>
          <span>
            Bahasa {langDef?.name} dijalankan di <b>server eksekusi publik</b>, bukan di browsermu — batas
            waktu 10 detik setiap kali menjalankan. Bila programmu membaca masukan, isi kolom Input (stdin) di
            bawah editor sebelum menekan Jalankan.
          </span>
        </div>
      )}

      <div className="mobile-switch">
        <button className={!showOutput ? "active" : ""} onClick={() => setShowOutput(false)}>
          Kode
        </button>
        <button className={showOutput ? "active" : ""} onClick={() => setShowOutput(true)}>
          Hasil
        </button>
      </div>

      <div className={`editor-main ${showOutput ? "show-output" : ""}`}>
        <div className="editor-pane">
          {/* Baris tab file = header kolom kiri (tinggi sama dengan header HASIL) */}
          <div className="file-tabs">
            {files.map((f, i) => (
              <button key={f.name + i} className={i === active ? "active" : ""} onClick={() => switchFile(i)}>
                {f.name}
              </button>
            ))}
          </div>
          <textarea ref={textareaRef} defaultValue={files[0]?.content || ""} />
          {!cmReady && <p style={{ padding: 12, color: "var(--muted)" }}>Memuat editor…</p>}
          {(project.language === "python" || serverRun) && (
            <div className="stdin-box">
              <label style={{ fontSize: 13, color: "var(--muted)" }}>
                Input (stdin) — satu baris untuk setiap kali program membaca masukan:
              </label>
              <textarea
                className="textarea"
                rows={2}
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Contoh: 7"
              />
            </div>
          )}
        </div>
        <div className="output-pane">
          <div className="output-head">
            Hasil
            <span className="num-group" style={{ marginLeft: "auto", fontWeight: 400, color: "var(--muted)", fontSize: 13 }}>
              <span className="num">
                <span className="ic"><IconEye /></span>
                {project.views}
              </span>
              ·
              <span className="num">
                <span className="ic"><IconHeartFilled /></span>
                {likes}
              </span>
            </span>
          </div>
          <div className="output-body">
            {outputMode === "preview" && (
              <iframe
                ref={iframeRef}
                title="Pratinjau"
                sandbox="allow-scripts"
                srcDoc={srcDoc || `<p style='font-family:sans-serif;color:${appMode === "gelap" ? "#9db0c8" : "#666"};padding:16px'>Tekan Jalankan untuk melihat hasil.</p>`}
              />
            )}
            {outputMode === "console" && (
              <div className="console-out">
                {consoleLines.length === 0 && <span style={{ color: "var(--muted)" }}>Tekan Jalankan untuk melihat hasil.</span>}
                {consoleLines.map((l, i) => (
                  <div key={i} className={l.error ? "err" : ""}>
                    {l.teks}
                  </div>
                ))}
                {project.language === "javascript" || project.language === "typescript" ? (
                  <iframe ref={iframeRef} title="Runner JS" sandbox="allow-scripts" srcDoc={srcDoc} style={{ display: "none" }} />
                ) : null}
              </div>
            )}
            {outputMode === "sql" && (
              <div>
                {sqlTables.length === 0 && <p style={{ padding: 12, color: "var(--muted)" }}>Tekan Jalankan untuk melihat hasil query.</p>}
                {sqlTables.map((t, i) => (
                  <table className="sql-table" key={i}>
                    <thead>
                      <tr>
                        {t.columns.map((c) => (
                          <th key={c}>{c}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {t.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci}>{String(cell)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
