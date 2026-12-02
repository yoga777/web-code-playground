# Web Code Playground — Versi Produksi (Vercel + Supabase)

Playground kode online **gratis untuk semua** dan ramah pemula, seperti CodePen versi sederhana:
tulis & jalankan **HTML, CSS, JavaScript, TypeScript, Python, dan SQL** langsung di browser
(PHP, Java, C, C++, Go tersedia sebagai mode editor). Bahasa Indonesia di seluruh UI.

Alur **list-first** ala Gamelab: halaman pertama adalah daftar code (Trending / Terbaru / Coding saya),
klik baris untuk masuk editor. URL asli Next.js — tombol Back/Forward browser bekerja alami.

## Teknologi

- **Next.js (App Router) + React** — di-deploy ke **Vercel**
- **Supabase (Postgres)** — seluruh data (pengguna, project, eksekusi, statistik) disimpan sebagai
  satu baris JSONB di tabel `app_state`, mengikuti pola UndanganKita.
  Bila env Supabase kosong, otomatis fallback ke file `data/db.json` (khusus dev lokal).
- **Sesi stateless** — cookie bertanda tangan HMAC-SHA256 (tanpa sesi di file/memory, aman di serverless).
- **Eksekusi 100% di browser** — CodeMirror, Pyodide, dan sql.js dimuat dari CDN (bukan npm), build ringan.
- Tamu anonim persisten: pekerjaan tamu tersimpan di database dan muncul di tab “Coding saya”.

Akun demo (seed otomatis): **admin@demo.id / admin123** (admin) dan **user@demo.id / user123**.

---

## Langkah Deploy (persis, ikuti urut)

### 1. Push folder ini ke GitHub
Folder ini menjadi folder **`app/`** di repo `yoga777/web-code-playground`, sehingga struktur repo:

```
web-code-playground/
├── index.html          (versi statis GitHub Pages — biarkan)
├── README.md           (readme repo)
└── app/                ← isi folder ini (package.json, app/, lib/, ...)
```

### 2. Import ke Vercel
1. Buka [vercel.com](https://vercel.com) → **Add New → Project** → pilih repo `yoga777/web-code-playground`.
2. Pada **Root Directory**, klik **Edit** → pilih **`app`**.
3. Framework Preset terdeteksi otomatis: **Next.js**. Build Command & Output biarkan default.
4. Belum perlu isi env apa pun dulu → klik **Deploy**.

### 3. Hubungkan Supabase
Pilih salah satu:

**Cara A — Integrasi Vercel (paling mudah, seperti UndanganKita):**
Di dashboard project Vercel → tab **Storage** → **Create Database** → **Supabase** → ikuti wizard.
Vercel otomatis mengisi env `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_URL`, dan `SUPABASE_SERVICE_ROLE_KEY`.

**Cara B — Manual:**
1. Buat project gratis di [supabase.com](https://supabase.com).
2. Di Vercel → **Settings → Environment Variables**, isi (Production):
   - `SUPABASE_URL` = URL project Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` = service role key (Project Settings → API)
   - `SESSION_SECRET` = string acak panjang (contoh: hasil `openssl rand -hex 32`)
   - `NEXT_PUBLIC_SITE_URL` = URL produksi final (contoh: `https://playground.yogalab.my.id`)

### 4. Buat tabel di Supabase
Buka Supabase Dashboard → **SQL Editor** → tempel & **Run** isi file
[`supabase/schema.sql`](supabase/schema.sql) (membuat tabel `app_state`).

### 5. Redeploy
Di Vercel → tab **Deployments** → titik tiga pada deployment terakhir → **Redeploy**
(agar env Supabase terbaca).

### 6. Verifikasi (wajib, dua request terpisah)
1. Buka situs → **+ Code Baru** → buat project → tulis kode → tunggu status **“Tersimpan di server ✓”**.
2. **Refresh halaman** → project & kode harus tetap ada.
3. **Daftar/login** → buka **/dashboard** di tab/request terpisah → sesi harus tetap masuk
   (membuktikan sesi cookie stateless persisten lintas request serverless).
4. Buka halaman publik `/p/{slug}` project → angka **dilihat** bertambah; tombol ❤️ menambah **suka**;
   statistik di halaman utama berubah.

### 7. (Opsional) Domain sendiri
Vercel → **Settings → Domains** → tambahkan subdomain, mis. `playground.yogalab.my.id`,
lalu sesuaikan `NEXT_PUBLIC_SITE_URL` dan redeploy.

---

## Menjalankan lokal

```bash
npm install
npm run dev        # http://localhost:3000 — memakai fallback file data/db.json
npm run build && npm run start
```

Untuk memakai Supabase saat lokal, salin `.env.example` menjadi `.env.local` dan isi variabelnya.

## Catatan jujur

- Eksekusi kode berjalan di browser pengunjung (aman & gratis). PHP/Java/C/C++/Go adalah
  **mode editor**: kode bisa ditulis & disimpan, belum bisa dijalankan — itu butuh server
  eksekusi (sandbox container) terpisah.
- Semua gratis: tidak ada paket premium/pembayaran. Batas penggunaan: project tanpa batas,
  1.000 eksekusi/hari, timeout 30 detik.
