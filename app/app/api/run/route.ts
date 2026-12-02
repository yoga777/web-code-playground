import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { loadState, saveState, uid } from "@/lib/store";

export const dynamic = "force-dynamic";
// Ruang untuk antrean + kompilasi + run (batas CPU 10 dtk) di server eksekusi.
export const maxDuration = 60;

// ============================================================
// Eksekusi bahasa server (PHP, Java, C, C++, Go) lewat API
// eksekusi publik Judge0 CE (https://ce.judge0.com) — gratis,
// tanpa API key. Kode TIDAK dijalankan di server kita sendiri;
// route ini meneruskan ke Judge0, menormalisasi hasil, lalu
// mencatat log eksekusi ke store (klien tidak mencatat ulang
// untuk jalur ini). Bahasa browser (website/js/ts/python/sql/
// json) tetap dieksekusi 100% di browser dan ditolak di sini.
//
// Catatan: API publik Piston (emkc.org) semula direncanakan,
// tetapi sejak 2026 POST /execute-nya whitelist-only (401).
// Judge0 CE adalah instance resmi proyek open-source Judge0
// dan terbukti menerima eksekusi tanpa kredensial.
// URL bisa dioverride lewat env RUN_API_URL (mis. Judge0 /
// Piston-compatible instance milik sendiri nanti).
// ============================================================

const JUDGE0_BASE = (
  process.env.RUN_API_URL || "https://ce.judge0.com"
).replace(/\/$/, "");

/** Bahasa katalog -> awalan nama bahasa di Judge0 (versi tertinggi dipilih). */
const JUDGE0_LANG: Record<string, { prefix: string; gccOnly?: boolean }> = {
  php: { prefix: "PHP (" },
  java: { prefix: "Java (" },
  c: { prefix: "C (", gccOnly: true },
  cpp: { prefix: "C++ (", gccOnly: true },
  go: { prefix: "Go (" },
};

/** ID cadangan (terverifikasi di ce.judge0.com) bila daftar bahasa tak terjangkau. */
const FALLBACK_ID: Record<string, number> = {
  php: 98, // PHP (8.3.11)
  java: 91, // Java (JDK 17.0.6)
  c: 103, // C (GCC 14.1.0)
  cpp: 105, // C++ (GCC 14.1.0)
  go: 107, // Go (1.23.5)
};

const BROWSER_LANGS = new Set([
  "website",
  "javascript",
  "typescript",
  "python",
  "sql",
  "json",
]);

const MAX_FILES = 20;
const MAX_TOTAL_KODE = 200 * 1024; // ±200KB total isi semua file
const MAX_STDIN = 16 * 1024;
const POTONG_ALIRAN = 100 * 1024; // potong stdout/stderr per aliran ±100KB
const CPU_LIMIT_DETIK = 10;

// ---------- Pilihan bahasa Judge0 (cache di memori modul) ----------
let langCache: { at: number; map: Record<string, number> } | null = null;

function bandingVersi(a: string, b: string): number {
  const pa = a.split(".").map((x) => parseInt(x, 10) || 0);
  const pb = b.split(".").map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d;
  }
  return 0;
}

function versiDariNama(nama: string): string {
  const cocok = nama.match(/\d+(?:\.\d+)+/g);
  return cocok ? cocok[cocok.length - 1] : "0";
}

async function ambilLanguageId(language: string): Promise<number> {
  const now = Date.now();
  if (!langCache || now - langCache.at > 10 * 60 * 1000) {
    try {
      const res = await fetch(`${JUDGE0_BASE}/languages`, {
        signal: AbortSignal.timeout(15000),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const map: Record<string, number> = {};
        if (Array.isArray(data)) {
          for (const [lang, cfg] of Object.entries(JUDGE0_LANG)) {
            let best: { id: number; versi: string } | null = null;
            for (const item of data) {
              const nama = String(item?.name || "");
              if (!nama.startsWith(cfg.prefix)) continue;
              if (cfg.gccOnly && !nama.includes("GCC")) continue;
              const versi = versiDariNama(nama);
              if (!best || bandingVersi(versi, best.versi) > 0) {
                best = { id: Number(item.id), versi };
              }
            }
            if (best) map[lang] = best.id;
          }
        }
        if (Object.keys(map).length) langCache = { at: now, map };
      }
    } catch {
      // Daftar bahasa tak terjangkau -> pakai ID cadangan di bawah.
    }
  }
  return langCache?.map[language] || FALLBACK_ID[language];
}

// ---------- ZIP (STORE, tanpa kompresi) untuk additional_files ----------
// Judge0 menerima file pendukung sebagai zip base64 yang diekstrak
// ke direktori kerja. Node tidak punya pembuat zip bawaan, jadi
// ditulis manual format ZIP paling sederhana (metode STORE).
const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buatZip(files: { name: string; content: string }[]): Buffer {
  const lokal: Buffer[] = [];
  const tengah: Buffer[] = [];
  let offset = 0;
  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((now.getFullYear() - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0xf) << 5) |
    (now.getDate() & 0x1f);

  for (const f of files) {
    const namaBuf = Buffer.from(f.name, "utf8");
    const dataBuf = Buffer.from(f.content, "utf8");
    const crc = crc32(dataBuf);

    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(20, 4); // versi minimum
    lh.writeUInt16LE(0x0800, 6); // flag UTF-8
    lh.writeUInt16LE(0, 8); // metode STORE
    lh.writeUInt16LE(dosTime, 10);
    lh.writeUInt16LE(dosDate, 12);
    lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(dataBuf.length, 18);
    lh.writeUInt32LE(dataBuf.length, 22);
    lh.writeUInt16LE(namaBuf.length, 26);
    lh.writeUInt16LE(0, 28);
    lokal.push(lh, namaBuf, dataBuf);

    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6);
    ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(0, 10);
    ch.writeUInt16LE(dosTime, 12);
    ch.writeUInt16LE(dosDate, 14);
    ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(dataBuf.length, 20);
    ch.writeUInt32LE(dataBuf.length, 24);
    ch.writeUInt16LE(namaBuf.length, 28);
    ch.writeUInt32LE(offset, 42);
    tengah.push(ch, namaBuf);

    offset += lh.length + namaBuf.length + dataBuf.length;
  }

  const cdOffset = offset;
  const cdSize = tengah.reduce((s, b) => s + b.length, 0);
  const akhir = Buffer.alloc(22);
  akhir.writeUInt32LE(0x06054b50, 0);
  akhir.writeUInt16LE(files.length, 8);
  akhir.writeUInt16LE(files.length, 10);
  akhir.writeUInt32LE(cdSize, 12);
  akhir.writeUInt32LE(cdOffset, 16);

  return Buffer.concat([...lokal, ...tengah, akhir]);
}

// ---------- Util ----------
function potong(s: string): string {
  return s.length > POTONG_ALIRAN ? s.slice(0, POTONG_ALIRAN) : s;
}

function dekodeB64(s: unknown): string {
  if (typeof s !== "string" || !s) return "";
  try {
    return Buffer.from(s, "base64").toString("utf8");
  } catch {
    return "";
  }
}

const PESAN_TAK_TERJANGKAU =
  "Server eksekusi sedang tidak terjangkau, coba lagi sebentar lagi.";

export async function POST(req: Request) {
  const user = await getCurrentUser(true);
  if (!user) return NextResponse.json({ error: "Tidak ada sesi." }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const language = String(body.language || "");
  if (BROWSER_LANGS.has(language)) {
    return NextResponse.json(
      { error: "Bahasa ini dijalankan langsung di browser, bukan lewat server eksekusi." },
      { status: 400 }
    );
  }
  if (!JUDGE0_LANG[language]) {
    return NextResponse.json(
      { error: "Bahasa tidak dikenal atau belum didukung server eksekusi." },
      { status: 400 }
    );
  }

  // ---------- Validasi file ----------
  const filesRaw = Array.isArray(body.files) ? body.files : [];
  if (filesRaw.length === 0) {
    return NextResponse.json({ error: "Tidak ada file untuk dijalankan." }, { status: 400 });
  }
  if (filesRaw.length > MAX_FILES) {
    return NextResponse.json(
      { error: `Terlalu banyak file (maksimal ${MAX_FILES}).` },
      { status: 400 }
    );
  }
  const files: { name: string; content: string }[] = [];
  let totalKode = 0;
  for (const f of filesRaw) {
    const name = typeof f?.name === "string" ? f.name.slice(0, 100) : "";
    const content = typeof f?.content === "string" ? f.content : "";
    if (!name) {
      return NextResponse.json({ error: "Nama file tidak valid." }, { status: 400 });
    }
    totalKode += content.length;
    files.push({ name, content });
  }
  if (totalKode > MAX_TOTAL_KODE) {
    return NextResponse.json(
      { error: "Total ukuran kode melebihi batas 200KB." },
      { status: 400 }
    );
  }

  const stdin = typeof body.stdin === "string" ? body.stdin.slice(0, MAX_STDIN) : "";
  const projectId = typeof body.projectId === "string" ? body.projectId : null;

  // ---------- Eksekusi di Judge0 ----------
  const mulai = Date.now();
  let data: any;
  try {
    const languageId = await ambilLanguageId(language);
    const payload: Record<string, unknown> = {
      language_id: languageId,
      source_code: Buffer.from(files[0].content, "utf8").toString("base64"),
      stdin: Buffer.from(stdin, "utf8").toString("base64"),
      cpu_time_limit: CPU_LIMIT_DETIK,
      wall_time_limit: CPU_LIMIT_DETIK * 2,
    };
    if (files.length > 1) {
      payload.additional_files = buatZip(files.slice(1)).toString("base64");
    }
    const res = await fetch(`${JUDGE0_BASE}/submissions?base64_encoded=true&wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(55000),
    });
    if (!res.ok) throw new Error(`Judge0 membalas ${res.status}`);
    data = await res.json();
  } catch {
    return NextResponse.json({ error: PESAN_TAK_TERJANGKAU }, { status: 502 });
  }

  // ---------- Normalisasi hasil ----------
  // Status Judge0: 3 Accepted, 5 Time Limit Exceeded, 6 Compilation
  // Error, 7-12 Runtime Error, 13 Internal Error, 14 Exec Format Error.
  const statusId = Number(data?.status?.id) || 0;
  const stdoutMentah = dekodeB64(data?.stdout);
  const stderrMentah = dekodeB64(data?.stderr);
  const compileMentah = dekodeB64(data?.compile_output);
  const pesanMentah = dekodeB64(data?.message);

  let status: "success" | "error" | "timeout" = "success";
  let stdout = "";
  let stderr = "";
  let exitCode: number | null =
    typeof data?.exit_code === "number" ? data.exit_code : null;

  if (statusId === 3) {
    status = "success";
    stdout = stdoutMentah;
    stderr = stderrMentah;
    if (exitCode === null) exitCode = 0;
  } else if (statusId === 5) {
    status = "timeout";
    stdout = stdoutMentah;
    stderr = stderrMentah;
  } else if (statusId === 6) {
    status = "error";
    stderr = compileMentah || pesanMentah;
  } else if (statusId >= 7 && statusId <= 12) {
    status = "error";
    stdout = stdoutMentah;
    // Pesan Judge0 ("Exited with error status N") hanya dipakai bila
    // tidak ada keluaran sama sekali; pesan error asli program (mis.
    // parse error PHP) umumnya sudah ada di stdout/stderr.
    stderr = stderrMentah || (stdoutMentah ? "" : pesanMentah);
  } else {
    status = "error";
    stdout = stdoutMentah;
    stderr = stderrMentah || compileMentah || pesanMentah ||
      `Server eksekusi membalas status tak dikenal (${data?.status?.description || statusId}).`;
  }

  stdout = potong(stdout);
  stderr = potong(stderr);
  const output = potong([stdout, stderr].filter(Boolean).join("\n"));

  // ---------- Catat eksekusi (sama seperti POST /api/executions) ----------
  try {
    const state = await loadState();
    state.executions.push({
      id: uid("e_"),
      userId: user.id,
      projectId,
      language,
      status: status === "success" ? "ok" : "error",
      durationMs: Math.max(0, Math.min(60000, Date.now() - mulai)),
      createdAt: new Date().toISOString(),
    });
    if (state.executions.length > 5000) {
      state.executions = state.executions.slice(-5000);
    }
    await saveState(state);
  } catch {
    // Hasil eksekusi tetap dikembalikan walau pencatatan gagal.
  }

  return NextResponse.json({ status, stdout, stderr, output, exitCode });
}
