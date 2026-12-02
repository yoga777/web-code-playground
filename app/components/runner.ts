"use client";
// Mesin eksekusi:
// - Website  : iframe sandbox (HTML+CSS+JS digabung)            [browser]
// - JS/TS    : iframe sandbox dengan penangkap console          [browser]
// - Python   : Pyodide di Web Worker (CDN)                      [browser]
// - SQL      : sql.js / SQLite WASM (CDN) dengan tabel `siswa`  [browser]
// - JSON     : validator                                        [browser]
// - PHP/Java/C/C++/Go : POST /api/run -> server eksekusi publik [server]

export interface RunResult {
  status: "ok" | "error";
  durationMs: number;
}

export function buildWebsiteSrcDoc(files: { name: string; content: string }[]): string {
  const html = files.find((f) => f.name.endsWith(".html"))?.content || "";
  const css = files.find((f) => f.name.endsWith(".css"))?.content || "";
  const js = files.find((f) => f.name.endsWith(".js"))?.content || "";
  let doc = html
    .replace(/<link[^>]*href=["']style\.css["'][^>]*>/gi, "")
    .replace(/<script[^>]*src=["']script\.js["'][^>]*>\s*<\/script>/gi, "");
  if (css) doc = doc.replace(/<\/head>/i, `<style>\n${css}\n</style></head>`);
  if (js) doc = doc.replace(/<\/body>/i, `<script>\n${js}\n</script></body>`);
  return doc;
}

export function buildJsRunnerSrcDoc(code: string): string {
  return `<!DOCTYPE html><html><body><script>
(function(){
  function kirim(tipe, teks){
    parent.postMessage({ sumber: "wcp-runner", tipe: tipe, teks: teks }, "*");
  }
  function format(v){
    if (typeof v === "string") return v;
    try { return JSON.stringify(v); } catch(e){ return String(v); }
  }
  ["log","info","warn","error"].forEach(function(m){
    var asli = console[m];
    console[m] = function(){
      kirim(m === "error" ? "error" : "log", Array.prototype.map.call(arguments, format).join(" "));
      asli.apply(console, arguments);
    };
  });
  window.onerror = function(msg){ kirim("error", String(msg)); };
  try {
${code}
    kirim("done", "");
  } catch(e) {
    kirim("error", (e && e.name ? e.name + ": " : "") + (e && e.message ? e.message : String(e)));
    kirim("done", "");
  }
})();
</script></body></html>`;
}

export async function transpileTs(code: string): Promise<string> {
  const w = window as any;
  if (!w.ts) {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/typescript/5.5.4/typescript.min.js");
  }
  if (w.ts) {
    return w.ts.transpile(code, { target: 2020, module: 1 });
  }
  return code;
}

const PY_WORKER_CODE = `
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
let pyodide = null;
const siap = (async () => { pyodide = await loadPyodide(); })();
self.onmessage = async (e) => {
  const { code, stdin } = e.data;
  try {
    await siap;
    let out = "";
    pyodide.setStdout({ batched: (s) => { out += s + "\\n"; } });
    pyodide.setStderr({ batched: (s) => { out += s + "\\n"; } });
    const teks = (stdin || "") + "\\n";
    const buffer = new TextEncoder().encode(teks);
    let pos = 0;
    pyodide.setStdin({ stdin: () => (pos < buffer.length ? buffer[pos++] : null) });
    await pyodide.runPythonAsync(code);
    self.postMessage({ ok: true, out });
  } catch (err) {
    self.postMessage({ ok: false, error: String(err) });
  }
};
`;

let pyWorker: Worker | null = null;

export function runPython(
  code: string,
  stdin: string
): Promise<{ ok: boolean; out: string; error?: string }> {
  return new Promise((resolve) => {
    if (!pyWorker) {
      const blob = new Blob([PY_WORKER_CODE], { type: "text/javascript" });
      pyWorker = new Worker(URL.createObjectURL(blob));
    }
    const worker = pyWorker;
    const timer = setTimeout(() => {
      worker.terminate();
      pyWorker = null;
      resolve({ ok: false, out: "", error: "Waktu habis (lebih dari 30 detik). Program dihentikan." });
    }, 30000);
    const handler = (e: MessageEvent) => {
      clearTimeout(timer);
      worker.removeEventListener("message", handler);
      resolve({ ok: e.data.ok, out: e.data.out || "", error: e.data.error });
    };
    worker.addEventListener("message", handler);
    worker.postMessage({ code, stdin });
  });
}

/** Sederhanakan pesan error Python: ambil baris terakhir traceback. */
export function ringkasErrorPython(err: string): string {
  const lines = err.split("\n").filter((l) => l.trim());
  const last = lines[lines.length - 1] || err;
  return "❌ " + last.replace(/^PythonError:\s*/, "");
}

let sqlJsPromise: Promise<any> | null = null;
function loadSqlJs(): Promise<any> {
  if (!sqlJsPromise) {
    sqlJsPromise = (async () => {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/sql-wasm.js");
      const initSqlJs = (window as any).initSqlJs;
      return initSqlJs({
        locateFile: (f: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${f}`,
      });
    })();
  }
  return sqlJsPromise;
}

export interface SqlTable {
  columns: string[];
  rows: any[][];
}

export async function runSql(code: string): Promise<{ tables: SqlTable[]; pesan: string[] }> {
  const SQL = await loadSqlJs();
  const db = new SQL.Database();
  db.run(`CREATE TABLE siswa (id INTEGER PRIMARY KEY, nama TEXT, kelas TEXT, nilai INTEGER);
    INSERT INTO siswa VALUES
    (1,'Budi','10A',85),(2,'Sari','10A',92),(3,'Andi','10A',74),
    (4,'Dewi','10B',88),(5,'Rina','10B',67),(6,'Joko','10B',95),
    (7,'Putri','10C',79),(8,'Agus','10C',81);`);
  const tables: SqlTable[] = [];
  const pesan: string[] = [];
  const statements = code
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s && !s.split("\n").every((l) => l.trim().startsWith("--") || !l.trim()));
  for (const stmt of statements) {
    const bersih = stmt.replace(/^--.*$/gm, "").trim();
    if (!bersih) continue;
    const res = db.exec(stmt);
    if (res && res.length) {
      tables.push({ columns: res[0].columns, rows: res[0].values });
    } else {
      pesan.push("Perintah berhasil dijalankan.");
    }
  }
  db.close();
  return { tables, pesan };
}

export interface ServerRunResult {
  status: "success" | "error" | "timeout";
  stdout: string;
  stderr: string;
  output: string;
  exitCode: number | null;
  /** Pesan ramah bila server eksekusi gagal dihubungi (HTTP 502/400). */
  error?: string;
}

/**
 * Jalankan bahasa server (PHP/Java/C/C++/Go) lewat route /api/run.
 * Eksekusi dicatat oleh server — pemanggil JANGAN mencatat ulang.
 */
export async function runServer(
  language: string,
  files: { name: string; content: string }[],
  stdin: string,
  projectId?: string
): Promise<ServerRunResult> {
  try {
    const res = await fetch("/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language, files, stdin, projectId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: "error",
        stdout: "",
        stderr: "",
        output: "",
        exitCode: null,
        error: data.error || "Gagal menjalankan kode di server.",
      };
    }
    return data as ServerRunResult;
  } catch {
    return {
      status: "error",
      stdout: "",
      stderr: "",
      output: "",
      exitCode: null,
      error: "Server eksekusi sedang tidak terjangkau, coba lagi sebentar lagi.",
    };
  }
}

export function runJson(code: string): { ok: boolean; teks: string } {
  try {
    const data = JSON.parse(code);
    return { ok: true, teks: "✅ JSON valid!\n\n" + JSON.stringify(data, null, 2) };
  } catch (e: any) {
    return { ok: false, teks: "❌ JSON tidak valid: " + (e.message || String(e)) };
  }
}

const loadedScripts = new Set<string>();
export function loadScript(src: string): Promise<void> {
  if (loadedScripts.has(src)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => {
      loadedScripts.add(src);
      resolve();
    };
    s.onerror = () => reject(new Error("Gagal memuat " + src));
    document.head.appendChild(s);
  });
}

export function loadCss(href: string) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = href;
  document.head.appendChild(l);
}
