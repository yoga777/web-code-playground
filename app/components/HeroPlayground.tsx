"use client";
// Editor mini INTERAKTIF di hero beranda: pengunjung bisa mengubah kode
// contoh dan menekan Jalankan — hasilnya tampil di panel bawah jendela,
// memakai mesin yang sama dengan editor penuh (components/runner.ts).
// Bahasa yang ditawarkan hanya yang berjalan di browser (instan, tanpa
// menunggu server): Python, JavaScript, Website, SQL.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  buildWebsiteSrcDoc,
  buildJsRunnerSrcDoc,
  runPython,
  ringkasErrorPython,
  runSql,
  loadScript,
  loadCss,
  type SqlTable,
} from "./runner";
import { loadTheme, EDITOR_THEMES } from "@/lib/themeClient";
import { IconPlay } from "@/components/icons";

const CM_BASE = "https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16";
const CM_SCRIPTS = [
  `${CM_BASE}/codemirror.min.js`,
  `${CM_BASE}/mode/xml/xml.min.js`,
  `${CM_BASE}/mode/css/css.min.js`,
  `${CM_BASE}/mode/javascript/javascript.min.js`,
  `${CM_BASE}/mode/htmlmixed/htmlmixed.min.js`,
  `${CM_BASE}/mode/python/python.min.js`,
  `${CM_BASE}/mode/sql/sql.min.js`,
];

type LangId = "python" | "javascript" | "website" | "sql";

interface Demo {
  id: LangId;
  label: string;
  file: string;
  mode: string;
  starter: string;
}

const DEMOS: Demo[] = [
  {
    id: "python",
    label: "Python",
    file: "main.py",
    mode: "python",
    starter: `# Ubah kode ini, lalu tekan ▶ Jalankan
nama = "Dunia"
print(f"Halo, {nama}!")

for i in range(1, 6):
    print("⭐" * i)`,
  },
  {
    id: "javascript",
    label: "JavaScript",
    file: "script.js",
    mode: "javascript",
    starter: `// Ubah kode ini, lalu tekan ▶ Jalankan
const buah = ["apel", "mangga", "jeruk"];
buah.forEach((b, i) => console.log(\`\${i + 1}. \${b}\`));

let total = 0;
for (let n = 1; n <= 5; n++) total += n;
console.log("Jumlah 1 sampai 5 =", total);`,
  },
  {
    id: "website",
    label: "Website",
    file: "index.html",
    mode: "htmlmixed",
    starter: `<!DOCTYPE html>
<html>
<head>
<style>
  body { font-family: sans-serif; text-align: center; padding: 30px; }
  button { background: #2563EB; color: white; border: none;
           padding: 10px 22px; border-radius: 8px;
           font-size: 16px; cursor: pointer; }
</style>
</head>
<body>
  <h1>Halo, Dunia! 👋</h1>
  <p>Tombol sudah diklik <b id="n">0</b> kali</p>
  <button onclick="klik()">Klik saya</button>
  <script>
    let n = 0;
    function klik() {
      n++;
      document.getElementById("n").textContent = n;
    }
  </script>
</body>
</html>`,
  },
  {
    id: "sql",
    label: "SQL",
    file: "query.sql",
    mode: "text/x-sql",
    starter: `-- Ada tabel contoh bernama "siswa"
-- (kolom: id, nama, kelas, nilai)
-- Coba tampilkan siswa bernilai 80 ke atas:

SELECT nama, kelas, nilai
FROM siswa
WHERE nilai >= 80
ORDER BY nilai DESC;`,
  },
];

interface Line {
  teks: string;
  error?: boolean;
}

type Out =
  | { type: "idle" }
  | { type: "console"; lines: Line[] }
  | { type: "preview"; srcDoc: string }
  | { type: "sql"; tables: SqlTable[]; pesan: string[] };

export default function HeroPlayground() {
  const [lang, setLang] = useState<LangId>("python");
  const [out, setOut] = useState<Out>({ type: "idle" });
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");
  const [cmReady, setCmReady] = useState(false);
  const [jsSrcDoc, setJsSrcDoc] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const cmRef = useRef<any>(null);
  const contentsRef = useRef<Record<LangId, string>>({
    python: DEMOS[0].starter,
    javascript: DEMOS[1].starter,
    website: DEMOS[2].starter,
    sql: DEMOS[3].starter,
  });
  const langRef = useRef<LangId>("python");
  langRef.current = lang;
  const runTimer = useRef<any>(null);
  const mulaiRef = useRef(0);

  const demo = DEMOS.find((d) => d.id === lang)!;

  // ---------- CodeMirror ----------
  useEffect(() => {
    loadCss(`${CM_BASE}/codemirror.min.css`);
    EDITOR_THEMES.filter((t) => t !== "default").forEach((t) => loadCss(`${CM_BASE}/theme/${t}.min.css`));
    (async () => {
      for (const src of CM_SCRIPTS) await loadScript(src);
      const CM = (window as any).CodeMirror;
      if (!CM || !textareaRef.current || cmRef.current) return;
      const prefs = loadTheme();
      const cm = CM.fromTextArea(textareaRef.current, {
        lineNumbers: true,
        indentUnit: 2,
        tabSize: 2,
        theme: prefs.editorTheme,
        mode: DEMOS[0].mode,
      });
      cm.setSize(null, 218);
      cm.setValue(contentsRef.current.python);
      cmRef.current = cm;
      setCmReady(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function onTheme(e: any) {
      const t = e.detail?.editorTheme;
      if (t) cmRef.current?.setOption("theme", t);
    }
    window.addEventListener("wcp-theme-change", onTheme);
    return () => window.removeEventListener("wcp-theme-change", onTheme);
  }, []);

  // Listener keluaran iframe runner JavaScript
  useEffect(() => {
    function onMsg(e: MessageEvent) {
      if (!e.data || e.data.sumber !== "wcp-runner") return;
      if (e.data.tipe === "done") {
        if (runTimer.current) clearTimeout(runTimer.current);
        setRunning(false);
        setStatus(selesaiDalam());
        return;
      }
      setOut((prev) =>
        prev.type === "console"
          ? { type: "console", lines: [...prev.lines, { teks: e.data.teks, error: e.data.tipe === "error" }] }
          : prev
      );
    }
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selesaiDalam() {
    const dtk = (performance.now() - mulaiRef.current) / 1000;
    return `Selesai dalam ${dtk.toFixed(1).replace(".", ",")} detik`;
  }

  function gantiBahasa(id: LangId) {
    if (id === lang) return;
    const cm = cmRef.current;
    if (cm) contentsRef.current[langRef.current] = cm.getValue();
    setLang(id);
    setOut({ type: "idle" });
    setStatus("");
    const next = DEMOS.find((d) => d.id === id)!;
    if (cm) {
      cm.setValue(contentsRef.current[id]);
      cm.setOption("mode", next.mode);
      cm.focus();
    }
  }

  function kodeSekarang(): string {
    const cm = cmRef.current;
    if (cm) {
      contentsRef.current[langRef.current] = cm.getValue();
      return cm.getValue();
    }
    return contentsRef.current[langRef.current];
  }

  async function jalankan() {
    if (running) return;
    const code = kodeSekarang();
    mulaiRef.current = performance.now();
    setRunning(true);
    setStatus("");
    try {
      if (lang === "website") {
        setOut({
          type: "preview",
          srcDoc: buildWebsiteSrcDoc([{ name: "index.html", content: code }]),
        });
        setStatus(selesaiDalam());
        setRunning(false);
      } else if (lang === "javascript") {
        setOut({ type: "console", lines: [] });
        setJsSrcDoc(buildJsRunnerSrcDoc(code));
        // Pengaman: bila pesan "done" tak kunjung datang, hentikan status berjalan.
        runTimer.current = setTimeout(() => {
          setRunning(false);
          setStatus(selesaiDalam());
        }, 4000);
      } else if (lang === "python") {
        setOut({ type: "console", lines: [{ teks: "⏳ Menjalankan Python… (pertama kali perlu memuat dulu, sebentar)" }] });
        const res = await runPython(code, "");
        const lines: Line[] = [];
        if (res.out) lines.push({ teks: res.out.replace(/\n$/, "") });
        if (!res.ok) lines.push({ teks: ringkasErrorPython(res.error || "Terjadi kesalahan."), error: true });
        if (!lines.length) lines.push({ teks: "(tidak ada keluaran — coba tambahkan print())" });
        setOut({ type: "console", lines });
        setStatus(res.ok ? selesaiDalam() : "Ada error — lihat baris merah di hasil");
        setRunning(false);
      } else if (lang === "sql") {
        const res = await runSql(code);
        setOut({ type: "sql", tables: res.tables, pesan: res.pesan });
        setStatus(selesaiDalam());
        setRunning(false);
      }
    } catch (e: any) {
      setOut({ type: "console", lines: [{ teks: "❌ " + (e.message || String(e)), error: true }] });
      setStatus("Ada error saat menjalankan");
      setRunning(false);
    }
  }

  return (
    <div className="code-window hero-play enter enter-1">
      <div className="cw-head">
        <span className="cw-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="cw-tab">{demo.file}</span>
        <span className="cw-lang">Coba langsung</span>
      </div>

      <div className="hp-bar">
        <div className="hp-tabs" role="tablist" aria-label="Pilih bahasa demo">
          {DEMOS.map((d) => (
            <button
              key={d.id}
              role="tab"
              aria-selected={lang === d.id}
              className={lang === d.id ? "active" : ""}
              onClick={() => gantiBahasa(d.id)}
            >
              {d.label}
            </button>
          ))}
        </div>
        <button className="btn btn-run hp-run" onClick={jalankan} disabled={running || !cmReady}>
          <span className="ic"><IconPlay /></span> {running ? "Berjalan…" : "Jalankan"}
        </button>
      </div>

      <div className="editor-pane hp-editor">
        <textarea ref={textareaRef} defaultValue={DEMOS[0].starter} aria-label="Editor kode demo" />
        {!cmReady && <p className="hp-loading">Memuat editor…</p>}
      </div>

      <div className="hp-out">
        <div className="hp-out-head">
          <span>{lang === "website" ? "Pratinjau" : "Hasil"}</span>
          {status && <span className="hp-status">{status}</span>}
        </div>
        <div className="hp-out-body">
          {out.type === "idle" && (
            <p className="hp-placeholder">
              Ubah kode di atas sesukamu, lalu tekan <b>Jalankan</b> — hasilnya muncul di sini.
              Tanpa daftar, tanpa instal.
            </p>
          )}
          {out.type === "console" && (
            <div className="console-out hp-console">
              {out.lines.length === 0 && <span style={{ color: "var(--muted)" }}>Menjalankan…</span>}
              {out.lines.map((l, i) => (
                <div key={i} className={l.error ? "err" : ""}>
                  {l.teks}
                </div>
              ))}
            </div>
          )}
          {out.type === "preview" && (
            <iframe title="Pratinjau hasil" sandbox="allow-scripts" srcDoc={out.srcDoc} className="hp-frame" />
          )}
          {out.type === "sql" && (
            <div className="hp-sql">
              {out.tables.length === 0 && (
                <p className="hp-placeholder">{out.pesan.join(" ") || "Query selesai tanpa hasil."}</p>
              )}
              {out.tables.map((t, i) => (
                <table className="sql-table" key={i} style={{ margin: 0 }}>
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
          {/* iframe tersembunyi untuk menjalankan JavaScript */}
          {lang === "javascript" && (
            <iframe title="Runner JavaScript" sandbox="allow-scripts" srcDoc={jsSrcDoc} style={{ display: "none" }} />
          )}
        </div>
      </div>

      <div className="hp-foot">
        <span>Ini baru demo 1 file. Di editor penuh: multi-file, tersimpan, bisa dibagikan.</span>
        <Link href="/bahasa" className="hp-cta">
          Buat Code Gratis <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
