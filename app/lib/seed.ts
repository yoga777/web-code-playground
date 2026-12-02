import crypto from "crypto";
import type { Execution, Project, ProjectFile, User } from "./types";
import { DEFAULT_THEME } from "./types";

// ============================================================
// Seed ORGANIK v2 — dataset contoh yang terasa seperti komunitas
// belajar sungguhan: penulis beragam, judul & kode karya pelajar,
// tanggal menyebar, views/likes mengikuti distribusi ekor panjang.
//
// Semua nilai RANCANGAN (deterministik): angka views/likes dan
// isi likedBy ditulis eksplisit di file ini — tidak ada
// Math.random saat runtime. Timestamp dihitung dari offset hari
// yang tetap terhadap waktu seed/migrasi dijalankan.
//
// Project seed ditandai internal: isExample = true (dipakai
// migrasi & statistik; tidak ada label khusus di UI). Persona
// seed TIDAK bisa login: hash di bawah
// berasal dari frasa acak yang tidak pernah dibagikan ke siapa
// pun, dan alamat emailnya fiktif.
// ============================================================

export const SEED_VERSION = 2;

const DAY = 86400000;

function at(now: number, daysAgo: number, hours = 0, minutes = 0): string {
  return new Date(now - daysAgo * DAY - hours * 3600000 - minutes * 60000).toISOString();
}

function seedPasswordHash(salt: string): string {
  return crypto
    .createHash("sha256")
    .update(salt + ":" + "persona-seed-tidak-untuk-login-7f3a91c2e5")
    .digest("hex");
}

// ---------- Persona ----------
interface PersonaDef {
  id: string;
  name: string;
  email: string;
  joinedDaysAgo: number;
}

const PERSONAS: PersonaDef[] = [
  { id: "seed_u_rizky", name: "Rizky Pratama", email: "rizky.pratama@gmail.com", joinedDaysAgo: 41 },
  { id: "seed_u_bagus", name: "Bagus Setiawan", email: "bagus.setiawan@gmail.com", joinedDaysAgo: 39 },
  { id: "seed_u_salsa", name: "Salsabila Nur", email: "salsabila.nur@gmail.com", joinedDaysAgo: 38 },
  { id: "seed_u_putri", name: "Putri Maharani", email: "putri.maharani@gmail.com", joinedDaysAgo: 36 },
  { id: "seed_u_dewi", name: "Dewi Anggraini", email: "dewi.anggraini@gmail.com", joinedDaysAgo: 35 },
  { id: "seed_u_fajar", name: "Fajar Ramadhan", email: "fajar.ramadhan@gmail.com", joinedDaysAgo: 33 },
  { id: "seed_u_andika", name: "Andika Saputra", email: "andika.saputra@gmail.com", joinedDaysAgo: 31 },
  { id: "seed_u_nabila", name: "Nabila Zahra", email: "nabila.zahra@gmail.com", joinedDaysAgo: 29 },
  { id: "seed_u_citra", name: "Citra Lestari", email: "citra.lestari@gmail.com", joinedDaysAgo: 24 },
  { id: "seed_u_dimas", name: "Dimas Prasetyo", email: "dimas.prasetyo@gmail.com", joinedDaysAgo: 21 },
  { id: "seed_u_rina", name: "Rina Amelia", email: "rina.amelia@gmail.com", joinedDaysAgo: 17 },
  { id: "seed_u_eko", name: "Eko Wahyudi", email: "eko.wahyudi@gmail.com", joinedDaysAgo: 12 },
];

const PERSONA_IDS = PERSONAS.map((p) => p.id);

/**
 * Pilih daftar pemberi like secara deterministik: persona lain
 * (di luar pemilik) dirotasi menurut `shift` agar komposisinya
 * bervariasi antar project, lalu id tambahan (akun demo/admin)
 * ditambahkan di urutan akhir bila masih kurang.
 */
function pickLikers(ownerId: string, count: number, shift: number, extra: string[]): string[] {
  if (count <= 0) return [];
  const pool = PERSONA_IDS.filter((id) => id !== ownerId);
  const rotated = pool.map((_, i) => pool[(i + shift) % pool.length]);
  const out = rotated.slice(0, Math.min(count, rotated.length));
  for (const id of extra) {
    if (out.length >= count) break;
    if (id !== ownerId && !out.includes(id)) out.push(id);
  }
  return out;
}

// ---------- Project ----------
interface SeedProjectDef {
  id: string;
  slug: string;
  owner: string; // persona id
  title: string;
  language: string;
  views: number;
  likes: number;
  likeShift: number;
  createdDaysAgo: number;
  createdHour: number;
  updatedDaysAgo: number; // <= createdDaysAgo
  updatedHour: number;
  files: ProjectFile[];
}

const SEED_PROJECTS: SeedProjectDef[] = [
  {
    id: "seed_p_01",
    slug: "belajar-looping-pola-bintang",
    owner: "seed_u_rizky",
    title: "Belajar Looping — Pola Bintang",
    language: "python",
    views: 286,
    likes: 13,
    likeShift: 0,
    createdDaysAgo: 34,
    createdHour: 3,
    updatedDaysAgo: 30,
    updatedHour: 5,
    files: [
      {
        name: "main.py",
        language: "python",
        content: `# belajar hari ke-3: looping bersarang
# tugasnya bikin pola bintang segitiga, awalnya stuck di spasi :(

# pola 1: segitiga siku
print("Pola segitiga:")
for i in range(1, 6):
    for j in range(i):
        print("*", end=" ")
    print()

print()

# pola 2: segitiga terbalik
print("Pola terbalik:")
for i in range(5, 0, -1):
    print("* " * i)

print()

# pola 3: piramida (ini yang paling susah kemarin)
print("Pola piramida:")
n = 5
for i in range(1, n + 1):
    spasi = " " * (n - i)
    bintang = "* " * i
    print(spasi + bintang)

# TODO: coba pola belah ketupat besok
`,
      },
    ],
  },
  {
    id: "seed_p_02",
    slug: "game-tebak-angka-1-100",
    owner: "seed_u_bagus",
    title: "Game Tebak Angka 1-100",
    language: "python",
    views: 243,
    likes: 12,
    likeShift: 3,
    createdDaysAgo: 27,
    createdHour: 6,
    updatedDaysAgo: 27,
    updatedHour: 6,
    files: [
      {
        name: "main.py",
        language: "python",
        content: `import random

# game tebak angka, terinspirasi dari tugas sekolah adek
# level: mudah (1-50), normal (1-100), susah (1-500)

def main():
    print("=== GAME TEBAK ANGKA ===")
    print("Pilih level: 1=mudah, 2=normal, 3=susah")
    level = input("Level: ")

    if level == "1":
        batas, nyawa = 50, 10
    elif level == "3":
        batas, nyawa = 500, 8
    else:
        batas, nyawa = 100, 7

    angka = random.randint(1, batas)
    print(f"Saya sudah memilih angka 1-{batas}. Kamu punya {nyawa} kesempatan!")

    for percobaan in range(1, nyawa + 1):
        tebak = int(input(f"Percobaan {percobaan}: "))
        if tebak == angka:
            print(f"BENAR!! Angkanya {angka}. Kamu menebak dalam {percobaan} percobaan.")
            if percobaan <= 3:
                print("Hebat, hoki atau jenius nih?")
            return
        elif tebak < angka:
            print("Kekecilan, naik lagi")
        else:
            print("Kegedean, turun lagi")

    print(f"Yah kesempatan habis. Angkanya tadi {angka}.")

main()
`,
      },
    ],
  },
  {
    id: "seed_p_03",
    slug: "web-portofolio-pertamaku",
    owner: "seed_u_putri",
    title: "web portofolio pertamaku",
    language: "website",
    views: 92,
    likes: 9,
    likeShift: 5,
    createdDaysAgo: 22,
    createdHour: 2,
    updatedDaysAgo: 19,
    updatedHour: 4,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Putri Maharani — Portofolio</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>Halo, saya Putri! 🌸</h1>
    <p id="sapaan">Selamat datang di portofolio saya</p>
  </header>

  <section>
    <h2>Tentang Saya</h2>
    <p>Saya mahasiswa semester 3 yang lagi belajar bikin website.
       Ini portofolio pertama saya, masih sederhana tapi saya bangga!</p>
  </section>

  <section>
    <h2>Yang Sedang Saya Pelajari</h2>
    <ul>
      <li>HTML & CSS (baru mulai)</li>
      <li>JavaScript dasar</li>
      <li>Python untuk tugas kuliah</li>
    </ul>
  </section>

  <section>
    <h2>Hubungi Saya</h2>
    <button id="btnEmail">Tampilkan Email</button>
    <p id="email"></p>
  </section>

  <footer>
    <small>Dibuat sambil belajar, 2026</small>
  </footer>
  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body {
  font-family: Georgia, serif;
  max-width: 640px;
  margin: 0 auto;
  padding: 24px 16px;
  background: #fff7f9;
  color: #333;
}
header { text-align: center; margin-bottom: 32px; }
h1 { color: #c2185b; }
h2 { color: #880e4f; border-bottom: 2px solid #f8bbd0; padding-bottom: 4px; }
button {
  background: #c2185b;
  color: #fff;
  border: none;
  padding: 8px 18px;
  border-radius: 20px;
  cursor: pointer;
}
footer { text-align: center; margin-top: 40px; color: #999; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// sapaan sesuai jam, biar kerasa hidup dikit
var jam = new Date().getHours();
var sapa = "Selamat datang di portofolio saya";
if (jam < 11) sapa = "Selamat pagi! Selamat datang di portofolio saya";
else if (jam < 15) sapa = "Selamat siang! Selamat datang di portofolio saya";
else if (jam < 19) sapa = "Selamat sore! Selamat datang di portofolio saya";
else sapa = "Selamat malam! Selamat datang di portofolio saya";
document.getElementById("sapaan").textContent = sapa;

document.getElementById("btnEmail").onclick = function () {
  document.getElementById("email").textContent = "putri.maharani@gmail.com";
  this.style.display = "none";
};`,
      },
    ],
  },
  {
    id: "seed_p_04",
    slug: "kalkulator-bmi",
    owner: "seed_u_salsa",
    title: "Kalkulator BMI",
    language: "javascript",
    views: 78,
    likes: 7,
    likeShift: 2,
    createdDaysAgo: 25,
    createdHour: 8,
    updatedDaysAgo: 24,
    updatedHour: 1,
    files: [
      {
        name: "main.js",
        language: "javascript",
        content: `// Kalkulator BMI (Body Mass Index)
// rumus: berat (kg) / (tinggi (m) * tinggi (m))

function hitungBMI(berat, tinggiCm) {
  var tinggiM = tinggiCm / 100;
  var bmi = berat / (tinggiM * tinggiM);
  return Math.round(bmi * 10) / 10;
}

function kategori(bmi) {
  if (bmi < 18.5) return "Kurus";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Kelebihan berat badan";
  return "Obesitas";
}

// coba beberapa data
var dataOrang = [
  { nama: "Salsa", berat: 52, tinggi: 160 },
  { nama: "Teman kos", berat: 68, tinggi: 165 },
  { nama: "Kakak", berat: 80, tinggi: 172 }
];

for (var i = 0; i < dataOrang.length; i++) {
  var o = dataOrang[i];
  var hasil = hitungBMI(o.berat, o.tinggi);
  console.log(o.nama + ": BMI " + hasil + " (" + kategori(hasil) + ")");
}

// catatan: kategori ini standar WHO, untuk orang Asia
// katanya batasnya agak beda. nanti saya cari lagi`,
      },
    ],
  },
];
SEED_PROJECTS.push(
  {
    id: "seed_p_05",
    slug: "query-rekap-nilai-per-kelas",
    owner: "seed_u_andika",
    title: "Query Rekap Nilai per Kelas",
    language: "sql",
    views: 64,
    likes: 5,
    likeShift: 7,
    createdDaysAgo: 18,
    createdHour: 5,
    updatedDaysAgo: 18,
    updatedHour: 5,
    files: [
      {
        name: "query.sql",
        language: "sql",
        content: `-- Rekap nilai per kelas (buat laporan wali kelas)
-- tabel: siswa (nama, kelas, nilai)

-- 1. rata-rata + jumlah siswa per kelas
SELECT kelas,
       COUNT(*) AS jumlah_siswa,
       ROUND(AVG(nilai), 2) AS rata_rata,
       MAX(nilai) AS nilai_tertinggi,
       MIN(nilai) AS nilai_terendah
FROM siswa
GROUP BY kelas
ORDER BY rata_rata DESC;

-- 2. siswa yang tidak lulus (di bawah KKM 70), urut dari yang paling kecil
-- SELECT nama, kelas, nilai FROM siswa WHERE nilai < 70 ORDER BY nilai ASC;

-- 3. peringkat 3 besar di semua kelas
-- SELECT nama, kelas, nilai FROM siswa ORDER BY nilai DESC LIMIT 3;`,
      },
    ],
  },
  {
    id: "seed_p_06",
    slug: "to-do-list-localstorage",
    owner: "seed_u_dewi",
    title: "To-Do List (localStorage)",
    language: "website",
    views: 57,
    likes: 6,
    likeShift: 1,
    createdDaysAgo: 20,
    createdHour: 4,
    updatedDaysAgo: 15,
    updatedHour: 7,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>To-Do List Dewi</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>📋 To-Do List</h1>
    <p class="sub">Data tersimpan di localStorage, jadi tidak hilang saat halaman ditutup.</p>
    <form id="form">
      <input id="input" placeholder="Tulis kegiatan..." autocomplete="off">
      <button type="submit">Tambah</button>
    </form>
    <ul id="list"></ul>
    <p id="info"></p>
  </main>
  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body { font-family: sans-serif; background: #f6f7fb; margin: 0; }
main { max-width: 480px; margin: 32px auto; background: #fff; padding: 24px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,.06); }
h1 { margin-top: 0; }
.sub { color: #777; font-size: 14px; }
form { display: flex; gap: 8px; }
input { flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 8px; }
button { padding: 10px 16px; border: none; border-radius: 8px; background: #2563EB; color: #fff; cursor: pointer; }
ul { list-style: none; padding: 0; }
li { display: flex; justify-content: space-between; padding: 10px 4px; border-bottom: 1px solid #eee; cursor: pointer; }
li.done span { text-decoration: line-through; color: #aaa; }
li button { background: none; color: #e11d48; padding: 0 4px; font-size: 16px; }
#info { color: #888; font-size: 13px; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// versi 2: sekarang pakai localStorage
// versi 1 dulu datanya hilang tiap refresh, kesel banget

var KEY = "todo-dewi";
var todos = JSON.parse(localStorage.getItem(KEY) || "[]");

var list = document.getElementById("list");
var info = document.getElementById("info");

function simpan() {
  localStorage.setItem(KEY, JSON.stringify(todos));
}

function render() {
  list.innerHTML = "";
  todos.forEach(function (t, i) {
    var li = document.createElement("li");
    if (t.done) li.className = "done";
    var span = document.createElement("span");
    span.textContent = t.text;
    span.onclick = function () { t.done = !t.done; simpan(); render(); };
    var del = document.createElement("button");
    del.textContent = "✕";
    del.onclick = function () { todos.splice(i, 1); simpan(); render(); };
    li.appendChild(span);
    li.appendChild(del);
    list.appendChild(li);
  });
  var sisa = todos.filter(function (t) { return !t.done; }).length;
  info.textContent = todos.length ? sisa + " dari " + todos.length + " kegiatan belum selesai" : "Belum ada kegiatan. Yuk tambah!";
}

document.getElementById("form").onsubmit = function (e) {
  e.preventDefault();
  var input = document.getElementById("input");
  if (!input.value.trim()) return;
  todos.push({ text: input.value.trim(), done: false });
  input.value = "";
  simpan();
  render();
};

render();`,
      },
    ],
  },
  {
    id: "seed_p_07",
    slug: "program-kasir-sederhana",
    owner: "seed_u_fajar",
    title: "Program Kasir Sederhana",
    language: "python",
    views: 45,
    likes: 4,
    likeShift: 4,
    createdDaysAgo: 16,
    createdHour: 9,
    updatedDaysAgo: 16,
    updatedHour: 9,
    files: [
      {
        name: "main.py",
        language: "python",
        content: `# Program kasir buat warung kopi punya bapak
# harga dalam rupiah, tanpa desimal biar gampang

menu = {
    "Kopi Tubruk": 8000,
    "Kopi Susu": 12000,
    "Teh Manis": 6000,
    "Mie Goreng": 13000,
    "Roti Bakar": 10000,
    "Gorengan": 2000,
}

print("=== MENU ===")
for nama, harga in menu.items():
    print(f"- {nama}: Rp{harga:,}")

# contoh belanjaan (nanti diganti input kalau sudah bisa)
belanja = [("Kopi Susu", 2), ("Gorengan", 5), ("Teh Manis", 1)]

print("\\n=== STRUK ===")
total = 0
for nama, qty in belanja:
    subtotal = menu[nama] * qty
    total += subtotal
    print(f"{nama} x{qty} = Rp{subtotal:,}")

print("-" * 28)
print(f"TOTAL: Rp{total:,}")

bayar = 50000
print(f"Bayar: Rp{bayar:,}")
print(f"Kembalian: Rp{bayar - total:,}")

# TODO: tambahin diskon kalau belanja di atas 100rb
`,
      },
    ],
  },
  {
    id: "seed_p_08",
    slug: "landing-page-kedai-kopi",
    owner: "seed_u_nabila",
    title: "Landing Page Kedai Kopi",
    language: "website",
    views: 39,
    likes: 4,
    likeShift: 6,
    createdDaysAgo: 13,
    createdHour: 2,
    updatedDaysAgo: 11,
    updatedHour: 3,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Kopi Senja — Kedai Kopi Kecil di Sudut Kota</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="hero">
    <h1>☕ Kopi Senja</h1>
    <p>Kopi lokal, harga masuk akal, tempat enak buat nugas.</p>
    <a href="#menu" class="btn">Lihat Menu</a>
  </header>

  <section id="menu">
    <h2>Menu Andalan</h2>
    <div class="grid">
      <div class="card"><h3>Es Kopi Senja</h3><p>Espresso + susu + gula aren</p><b>Rp18.000</b></div>
      <div class="card"><h3>Tubruk Robusta</h3><p>Seduh manual, pahitnya nendang</p><b>Rp12.000</b></div>
      <div class="card"><h3>Matcha Latte</h3><p>Buat yang tidak minum kopi</p><b>Rp20.000</b></div>
    </div>
  </section>

  <section>
    <h2>Jam Buka</h2>
    <p>Senin–Jumat 08.00–22.00<br>Sabtu–Minggu 09.00–23.00</p>
    <p id="status"></p>
  </section>

  <footer><small>© 2026 Kopi Senja</small></footer>
  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body { margin: 0; font-family: 'Segoe UI', sans-serif; color: #2d2320; background: #fdf9f4; }
.hero { text-align: center; padding: 64px 20px; background: #3e2c22; color: #f5e9dc; }
.hero h1 { font-size: 40px; margin: 0 0 8px; }
.btn { display: inline-block; margin-top: 14px; background: #d97706; color: #fff; padding: 10px 24px; border-radius: 999px; text-decoration: none; }
section { max-width: 720px; margin: 0 auto; padding: 32px 20px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; }
.card { background: #fff; border: 1px solid #eadfce; border-radius: 10px; padding: 16px; }
footer { text-align: center; padding: 24px; color: #a08b7a; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// status buka/tutup otomatis berdasarkan jam
var jam = new Date().getHours();
var buka = jam >= 8 && jam < 22;
document.getElementById("status").textContent = buka
  ? "🟢 Sekarang kami BUKA, silakan mampir!"
  : "🔴 Maaf, sekarang kami tutup. Sampai jumpa besok!";`,
      },
    ],
  },
  {
    id: "seed_p_09",
    slug: "form-login-validasi",
    owner: "seed_u_rizky",
    title: "Form Login + Validasi",
    language: "website",
    views: 31,
    likes: 3,
    likeShift: 8,
    createdDaysAgo: 11,
    createdHour: 7,
    updatedDaysAgo: 11,
    updatedHour: 7,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Login</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <form id="formLogin" novalidate>
    <h1>Masuk</h1>
    <label>Email
      <input type="email" id="email" placeholder="nama@email.com">
      <small class="error" id="errEmail"></small>
    </label>
    <label>Password
      <input type="password" id="password" placeholder="Minimal 8 karakter">
      <small class="error" id="errPassword"></small>
    </label>
    <button type="submit">Masuk</button>
    <p id="hasil"></p>
    <p class="hint">Coba: email apa saja yang valid + password 8+ karakter.</p>
  </form>
  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body { font-family: sans-serif; background: #eef2f7; display: flex; justify-content: center; padding: 48px 16px; }
form { background: #fff; padding: 28px; border-radius: 12px; width: 320px; box-shadow: 0 4px 20px rgba(0,0,0,.08); }
h1 { margin-top: 0; font-size: 22px; }
label { display: block; margin-bottom: 14px; font-size: 14px; }
input { display: block; width: 100%; margin-top: 6px; padding: 10px; border: 1px solid #ccc; border-radius: 8px; box-sizing: border-box; }
input.invalid { border-color: #dc2626; }
.error { color: #dc2626; min-height: 14px; display: block; }
button { width: 100%; padding: 11px; background: #2563EB; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-size: 15px; }
.hint { color: #888; font-size: 12px; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// latihan validasi form tanpa library
// pesan error muncul di bawah field masing-masing

var form = document.getElementById("formLogin");

form.addEventListener("submit", function (e) {
  e.preventDefault();

  var email = document.getElementById("email");
  var password = document.getElementById("password");
  var ok = true;

  // validasi email: pola sederhana saja
  var polaEmail = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  if (!polaEmail.test(email.value)) {
    document.getElementById("errEmail").textContent = "Format email belum benar";
    email.classList.add("invalid");
    ok = false;
  } else {
    document.getElementById("errEmail").textContent = "";
    email.classList.remove("invalid");
  }

  if (password.value.length < 8) {
    document.getElementById("errPassword").textContent = "Password minimal 8 karakter";
    password.classList.add("invalid");
    ok = false;
  } else {
    document.getElementById("errPassword").textContent = "";
    password.classList.remove("invalid");
  }

  var hasil = document.getElementById("hasil");
  if (ok) {
    hasil.textContent = "✅ Validasi lolos! (ini cuma demo, belum ada server)";
    hasil.style.color = "green";
  } else {
    hasil.textContent = "";
  }
});`,
      },
    ],
  },
  {
    id: "seed_p_10",
    slug: "konversi-suhu-cfk",
    owner: "seed_u_bagus",
    title: "Konversi Suhu C/F/K",
    language: "javascript",
    views: 24,
    likes: 2,
    likeShift: 9,
    createdDaysAgo: 9,
    createdHour: 1,
    updatedDaysAgo: 9,
    updatedHour: 1,
    files: [
      {
        name: "main.js",
        language: "javascript",
        content: `// konversi suhu: Celcius, Fahrenheit, Kelvin
// rumus dari buku fisika kelas 10

function cKeF(c) { return c * 9 / 5 + 32; }
function cKeK(c) { return c + 273.15; }
function fKeC(f) { return (f - 32) * 5 / 9; }

var suhu = [0, 25, 37, 100];

console.log("Celcius -> Fahrenheit -> Kelvin");
suhu.forEach(function (c) {
  console.log(c + "°C = " + cKeF(c) + "°F = " + cKeK(c) + "K");
});

console.log("");
console.log("Cek balik: 98.6°F = " + fKeC(98.6).toFixed(1) + "°C (suhu badan normal)");`,
      },
    ],
  }
);
SEED_PROJECTS.push(
  {
    id: "seed_p_11",
    slug: "stopwatch-dan-timer",
    owner: "seed_u_dewi",
    title: "Stopwatch & Timer",
    language: "javascript",
    views: 19,
    likes: 2,
    likeShift: 10,
    createdDaysAgo: 8,
    createdHour: 6,
    updatedDaysAgo: 6,
    updatedHour: 2,
    files: [
      {
        name: "main.js",
        language: "javascript",
        content: `// Stopwatch sederhana pakai Date
// dicoba juga mode countdown di bawah

function format(ms) {
  var totalDetik = Math.floor(ms / 1000);
  var menit = Math.floor(totalDetik / 60);
  var detik = totalDetik % 60;
  var perSeratus = Math.floor((ms % 1000) / 10);
  function dua(n) { return (n < 10 ? "0" : "") + n; }
  return dua(menit) + ":" + dua(detik) + "." + dua(perSeratus);
}

// simulasi: anggap ini hasil pencatatan waktu lari 100m teman-teman
var catatan = [12450, 11980, 13210, 11050, 12870];

console.log("Hasil lomba lari 100m:");
catatan.forEach(function (ms, i) {
  console.log("Peserta " + (i + 1) + ": " + format(ms));
});

var tercepat = Math.min.apply(null, catatan);
console.log("Tercepat: " + format(tercepat));

// TODO: bikin versi web-nya pakai setInterval biar jalan real-time`,
      },
    ],
  },
  {
    id: "seed_p_12",
    slug: "tabel-perkalian-otomatis",
    owner: "seed_u_salsa",
    title: "Tabel Perkalian Otomatis",
    language: "python",
    views: 13,
    likes: 1,
    likeShift: 0,
    createdDaysAgo: 6,
    createdHour: 3,
    updatedDaysAgo: 6,
    updatedHour: 3,
    files: [
      {
        name: "main.py",
        language: "python",
        content: `# tabel perkalian buat bantu adek belajar matematika

def tabel(n, sampai=10):
    print(f"Perkalian {n}:")
    for i in range(1, sampai + 1):
        print(f"{n} x {i} = {n * i}")
    print()

for angka in [3, 7, 8]:
    tabel(angka)

# yang 7 dan 8 katanya paling susah dihafal, semangat dek`,
      },
    ],
  },
  {
    id: "seed_p_13",
    slug: "belajar-json-data-buku",
    owner: "seed_u_andika",
    title: "Belajar JSON — Data Buku",
    language: "json",
    views: 10,
    likes: 1,
    likeShift: 1,
    createdDaysAgo: 5,
    createdHour: 4,
    updatedDaysAgo: 5,
    updatedHour: 4,
    files: [
      {
        name: "data.json",
        language: "json",
        content: `{
  "koleksi": "Perpustakaan Kecilku",
  "terakhirDiperbarui": "minggu lalu",
  "buku": [
    {
      "judul": "Laskar Pelangi",
      "penulis": "Andrea Hirata",
      "tahun": 2005,
      "genre": "novel",
      "sudahDibaca": true,
      "ratingSaya": 5
    },
    {
      "judul": "Bumi Manusia",
      "penulis": "Pramoedya Ananta Toer",
      "tahun": 1980,
      "genre": "novel sejarah",
      "sudahDibaca": true,
      "ratingSaya": 5
    },
    {
      "judul": "Atomic Habits (terjemahan)",
      "penulis": "James Clear",
      "tahun": 2018,
      "genre": "pengembangan diri",
      "sudahDibaca": false,
      "ratingSaya": null
    },
    {
      "judul": "Algoritma dan Pemrograman",
      "penulis": "Rinaldi Munir",
      "tahun": 2016,
      "genre": "textbook",
      "sudahDibaca": false,
      "ratingSaya": null,
      "catatan": "buat kuliah semester depan"
    }
  ]
}`,
      },
    ],
  },
  {
    id: "seed_p_14",
    slug: "kalkulator-cicilan",
    owner: "seed_u_fajar",
    title: "Kalkulator Cicilan",
    language: "javascript",
    views: 9,
    likes: 1,
    likeShift: 2,
    createdDaysAgo: 4,
    createdHour: 5,
    updatedDaysAgo: 4,
    updatedHour: 5,
    files: [
      {
        name: "main.js",
        language: "javascript",
        content: `// Kalkulator cicilan motor (bunga flat, yang umum di dealer)
// total bunga = pokok x bunga per tahun x lama tahun

function rupiah(n) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

function hitungCicilan(harga, dp, bungaTahunan, bulan) {
  var pokok = harga - dp;
  var totalBunga = pokok * bungaTahunan * (bulan / 12);
  var totalBayar = pokok + totalBunga;
  return {
    pokok: pokok,
    perBulan: totalBayar / bulan,
    total: totalBayar + dp
  };
}

var hasil = hitungCicilan(24000000, 4000000, 0.12, 24);
console.log("Harga motor : " + rupiah(24000000));
console.log("DP          : " + rupiah(4000000));
console.log("Cicilan     : " + rupiah(hasil.perBulan) + " / bulan selama 24 bulan");
console.log("Total keluar: " + rupiah(hasil.total));

// masih nabung... semoga tahun depan kebeli`,
      },
    ],
  },
  {
    id: "seed_p_15",
    slug: "daftar-belanja-mingguan",
    owner: "seed_u_putri",
    title: "Daftar Belanja Mingguan",
    language: "python",
    views: 3,
    likes: 0,
    likeShift: 0,
    createdDaysAgo: 2,
    createdHour: 8,
    updatedDaysAgo: 2,
    updatedHour: 8,
    files: [
      {
        name: "main.py",
        language: "python",
        content: `# daftar belanja buat kosan, biar tidak kalap di minimarket

belanja = [
    ("Beras 5kg", 68000),
    ("Telur 1kg", 29000),
    ("Mie instan x5", 17500),
    ("Sabun + sampo", 24000),
    ("Kopi sachet x10", 15000),
]

total = 0
for nama, harga in belanja:
    print(f"- {nama}: Rp{harga:,}")
    total += harga

print(f"Total: Rp{total:,}")

budget = 200000
print(f"Sisa budget: Rp{budget - total:,}")
if total <= budget:
    print("Aman, masih di bawah budget :)")
else:
    print("Waduh, over budget!")
`,
      },
    ],
  },
  {
    id: "seed_p_16",
    slug: "fibonacci-dan-bilangan-prima",
    owner: "seed_u_nabila",
    title: "Fibonacci & Bilangan Prima",
    language: "c",
    views: 0,
    likes: 0,
    likeShift: 0,
    createdDaysAgo: 1,
    createdHour: 10,
    updatedDaysAgo: 1,
    updatedHour: 10,
    files: [
      {
        name: "main.c",
        language: "c",
        content: `#include <stdio.h>
#include <stdbool.h>

// tugas struktur data minggu ini: fibonacci + cek prima
// bahasa C mode editor di sini, jadi saya tes-nya di laptop

bool isPrima(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

int main() {
    // fibonacci 15 angka pertama
    long a = 0, b = 1;
    printf("Fibonacci: ");
    for (int i = 0; i < 15; i++) {
        printf("%ld ", a);
        long berikut = a + b;
        a = b;
        b = berikut;
    }
    printf("\\n");

    // bilangan prima di bawah 50
    printf("Prima < 50: ");
    for (int n = 2; n < 50; n++) {
        if (isPrima(n)) printf("%d ", n);
    }
    printf("\\n");
    return 0;
}
`,
      },
    ],
  }
);

// ---------- Log eksekusi ----------
// [projectId, userId, hariKeBelakang, jamTambahan, status, durasiMs]
type ExecSpec = [string, string, number, number, "ok" | "error", number];

const EXEC_SPECS: ExecSpec[] = [
  ["seed_p_01", "seed_u_rizky", 13, 2, "ok", 210],
  ["seed_p_01", "seed_u_rizky", 13, 5, "error", 96],
  ["seed_p_01", "seed_u_salsa", 12, 1, "ok", 188],
  ["seed_p_04", "seed_u_salsa", 12, 3, "ok", 132],
  ["seed_p_02", "seed_u_bagus", 11, 4, "ok", 1540],
  ["seed_p_02", "seed_u_dewi", 11, 7, "ok", 2210],
  ["seed_p_07", "seed_u_fajar", 10, 2, "ok", 240],
  ["seed_p_05", "seed_u_andika", 10, 6, "ok", 88],
  ["seed_p_05", "seed_u_andika", 10, 6, "error", 41],
  ["seed_p_03", "seed_u_putri", 9, 3, "ok", 64],
  ["seed_p_06", "seed_u_dewi", 9, 5, "ok", 71],
  ["seed_p_10", "seed_u_bagus", 8, 2, "ok", 118],
  ["seed_p_01", "seed_u_citra", 8, 8, "ok", 176],
  ["seed_p_09", "seed_u_rizky", 7, 1, "ok", 83],
  ["seed_p_02", "seed_u_rina", 7, 4, "ok", 1980],
  ["seed_p_12", "seed_u_salsa", 6, 2, "ok", 145],
  ["seed_p_08", "seed_u_nabila", 6, 5, "ok", 59],
  ["seed_p_04", "seed_u_dimas", 5, 3, "error", 37],
  ["seed_p_04", "seed_u_salsa", 5, 4, "ok", 129],
  ["seed_p_11", "seed_u_dewi", 5, 7, "ok", 342],
  ["seed_p_13", "seed_u_andika", 4, 2, "ok", 22],
  ["seed_p_14", "seed_u_fajar", 4, 6, "ok", 141],
  ["seed_p_06", "seed_u_putri", 3, 1, "ok", 77],
  ["seed_p_07", "seed_u_eko", 3, 4, "ok", 231],
  ["seed_p_03", "seed_u_putri", 3, 8, "ok", 66],
  ["seed_p_10", "seed_u_bagus", 2, 2, "error", 29],
  ["seed_p_10", "seed_u_bagus", 2, 3, "ok", 121],
  ["seed_p_15", "seed_u_putri", 2, 6, "ok", 158],
  ["seed_p_01", "seed_u_dimas", 1, 1, "ok", 183],
  ["seed_p_02", "seed_u_bagus", 1, 3, "ok", 1750],
  ["seed_p_09", "seed_u_citra", 1, 5, "ok", 91],
  ["seed_p_12", "seed_u_rina", 1, 7, "ok", 139],
  ["seed_p_05", "seed_u_andika", 0, 1, "ok", 92],
  ["seed_p_11", "seed_u_dewi", 0, 2, "ok", 356],
  ["seed_p_14", "seed_u_fajar", 0, 3, "error", 44],
  ["seed_p_14", "seed_u_fajar", 0, 4, "ok", 138],
  ["seed_p_08", "seed_u_nabila", 0, 5, "ok", 61],
  ["seed_p_06", "seed_u_dewi", 0, 6, "ok", 74],
  ["seed_p_15", "seed_u_putri", 0, 7, "ok", 162],
  ["seed_p_01", "seed_u_rizky", 0, 8, "ok", 205],
  ["seed_p_13", "seed_u_andika", 0, 9, "ok", 25],
  ["seed_p_03", "seed_u_dimas", 0, 10, "ok", 69],
];

const PROJECT_LANG: Record<string, string> = Object.fromEntries(
  SEED_PROJECTS.map((p) => [p.id, p.language])
);

// ---------- Builder ----------
export interface OrganicSeed {
  users: User[];
  projects: Project[];
  executions: Execution[];
}

/**
 * Bangun dataset organik lengkap.
 * `extraLikerIds` = id akun non-persona yang ikut memberi like di
 * project terpopuler (akun demo & admin), agar jumlah likedBy
 * selalu sama dengan angka likes yang dirancang.
 */
export function buildOrganicSeed(now: number, extraLikerIds: string[]): OrganicSeed {
  const users: User[] = PERSONAS.map((p) => ({
    id: p.id,
    email: p.email,
    name: p.name,
    passwordHash: seedPasswordHash("seed-" + p.id),
    salt: "seed-" + p.id,
    role: "user",
    theme: { ...DEFAULT_THEME },
    createdAt: at(now, p.joinedDaysAgo, 5, 17),
  }));

  const projects: Project[] = SEED_PROJECTS.map((d) => ({
    id: d.id,
    slug: d.slug,
    ownerId: d.owner,
    title: d.title,
    language: d.language,
    files: d.files.map((f) => ({ ...f })),
    visibility: "public",
    views: d.views,
    likedBy: pickLikers(d.owner, d.likes, d.likeShift, extraLikerIds),
    isExample: true,
    createdAt: at(now, d.createdDaysAgo, d.createdHour, 23),
    updatedAt: at(now, d.updatedDaysAgo, d.updatedHour, 41),
  }));

  const executions: Execution[] = EXEC_SPECS.map((s, i) => ({
    id: "seed_e_" + String(i + 1).padStart(2, "0"),
    userId: s[1],
    projectId: s[0],
    language: PROJECT_LANG[s[0]] || "website",
    status: s[4],
    durationMs: s[5],
    createdAt: at(now, s[2], s[3], (i * 7) % 50),
  }));

  return { users, projects, executions };
}
