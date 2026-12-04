import crypto from "crypto";
import type { Execution, Project, ProjectFile, User } from "./types";
import { DEFAULT_THEME } from "./types";

// ============================================================
// Seed ORGANIK v5 — dataset contoh yang terasa seperti komunitas
// sungguhan, tapi isinya kini kode SIAP PAKAI untuk developer:
// komponen UI (slider, modal, navbar), utilitas, dan pola data
// untuk SEMUA bahasa (4 contoh per bahasa, 44 project), ditambah
// 5 game HTML5 utuh yang bisa dimainkan (Ular, Breakout, Tetris,
// Flappy, Memori Kartu) — total 49 project. Penulis beragam,
// tanggal menyebar, views/likes ekor panjang.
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

export const SEED_VERSION = 5;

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
    slug: "komponen-slider-gambar-siap-pakai",
    owner: "seed_u_rizky",
    title: "Komponen Slider Gambar — Otomatis + Tombol Geser",
    language: "website",
    views: 342,
    likes: 21,
    likeShift: 0,
    createdDaysAgo: 34,
    createdHour: 3,
    updatedDaysAgo: 30,
    updatedHour: 5,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Slider Gambar — Komponen Siap Pakai</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Slider Gambar</h1>
  <p>Komponen slider tanpa library: tombol geser, titik indikator,
     dan putar otomatis (berhenti saat kursor di atasnya).
     Tinggal ganti isi tiap .slide dengan gambar/teks kamu.</p>

  <div class="slider" id="slider">
    <div class="slides">
      <div class="slide aktif" style="background:#2563EB">
        <h2>Slide 1</h2>
        <p>Selamat datang di toko kami</p>
      </div>
      <div class="slide" style="background:#059669">
        <h2>Slide 2</h2>
        <p>Promo minggu ini: diskon 30%</p>
      </div>
      <div class="slide" style="background:#7C3AED">
        <h2>Slide 3</h2>
        <p>Produk baru sudah datang</p>
      </div>
      <div class="slide" style="background:#D97706">
        <h2>Slide 4</h2>
        <p>Testimoni pelanggan kami</p>
      </div>
    </div>
    <button class="nav prev" id="btnPrev" aria-label="Sebelumnya">&#10094;</button>
    <button class="nav next" id="btnNext" aria-label="Berikutnya">&#10095;</button>
    <div class="dots" id="dots"></div>
  </div>

  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body {
  font-family: sans-serif;
  max-width: 720px;
  margin: 0 auto;
  padding: 24px 16px 48px;
  color: #17233b;
}
.slider {
  position: relative;
  overflow: hidden;
  border-radius: 14px;
}
.slides { display: flex; transition: transform .5s ease; }
.slide {
  min-width: 100%;
  color: #fff;
  text-align: center;
  padding: 64px 24px;
  box-sizing: border-box;
}
.slide h2 { margin: 0 0 8px; font-size: 30px; }
.slide p { margin: 0; opacity: .9; }
.nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 42px; height: 42px;
  border: none; border-radius: 50%;
  background: rgba(0,0,0,.35);
  color: #fff; font-size: 18px;
  cursor: pointer;
}
.nav:hover { background: rgba(0,0,0,.55); }
.prev { left: 12px; }
.next { right: 12px; }
.dots {
  position: absolute;
  bottom: 12px; left: 0; right: 0;
  display: flex; gap: 8px; justify-content: center;
}
.dots button {
  width: 11px; height: 11px; border-radius: 50%;
  border: none; cursor: pointer;
  background: rgba(255,255,255,.45);
}
.dots button.aktif { background: #fff; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// Slider sederhana: indeks aktif digeser, .slides digeser pakai
// transform translateX. Autoplay jalan tiap 4 detik, berhenti
// sementara saat kursor berada di atas slider.
const slider = document.getElementById("slider");
const slidesEl = slider.querySelector(".slides");
const slides = slider.querySelectorAll(".slide");
const dotsEl = document.getElementById("dots");
let indeks = 0;
let timer = null;

// buat titik indikator sesuai jumlah slide
slides.forEach((_, i) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", "Ke slide " + (i + 1));
  b.onclick = () => tampilkan(i);
  dotsEl.appendChild(b);
});
const dots = dotsEl.querySelectorAll("button");

function tampilkan(i) {
  indeks = (i + slides.length) % slides.length;
  slidesEl.style.transform = "translateX(-" + indeks * 100 + "%)";
  dots.forEach((d, j) => d.classList.toggle("aktif", j === indeks));
}

function mulaiOtomatis() {
  timer = setInterval(() => tampilkan(indeks + 1), 4000);
}
function berhentiOtomatis() {
  clearInterval(timer);
}

document.getElementById("btnPrev").onclick = () => tampilkan(indeks - 1);
document.getElementById("btnNext").onclick = () => tampilkan(indeks + 1);
slider.addEventListener("mouseenter", berhentiOtomatis);
slider.addEventListener("mouseleave", mulaiOtomatis);

tampilkan(0);
mulaiOtomatis();`,
      },
    ],
  },
  {
    id: "seed_p_02",
    slug: "komponen-modal-popup-dan-toast",
    owner: "seed_u_salsa",
    title: "Komponen Modal Popup & Toast Notifikasi",
    language: "website",
    views: 268,
    likes: 16,
    likeShift: 1,
    createdDaysAgo: 32,
    createdHour: 7,
    updatedDaysAgo: 25,
    updatedHour: 9,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Modal & Toast — Komponen Siap Pakai</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Modal Popup & Toast</h1>
  <p>Dua komponen yang hampir selalu dibutuhkan di web app:
     modal untuk konfirmasi, toast untuk pemberitahuan singkat.</p>

  <button class="btn" id="btnModal">Buka Modal Konfirmasi</button>
  <button class="btn" id="btnToast">Tampilkan Toast Sukses</button>
  <button class="btn bahaya" id="btnHapus">Simulasi Hapus Data</button>

  <!-- Modal: sembunyi sampai class .tampil ditambahkan -->
  <div class="overlay" id="overlay">
    <div class="modal">
      <h2 id="modalJudul">Judul modal</h2>
      <p id="modalIsi">Isi modal ditulis di sini.</p>
      <div class="modal-aksi">
        <button class="btn" id="btnBatal">Batal</button>
        <button class="btn utama" id="btnYa">Ya, Lanjutkan</button>
      </div>
    </div>
  </div>

  <!-- Wadah toast, isinya dibuat dari JavaScript -->
  <div class="toasts" id="toasts"></div>

  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body {
  font-family: sans-serif;
  max-width: 640px;
  margin: 0 auto;
  padding: 24px 16px 48px;
  color: #17233b;
}
.btn {
  background: #eef2f9; color: #17233b;
  border: 1px solid #dbe3ef; border-radius: 10px;
  padding: 10px 18px; font-size: 15px; cursor: pointer;
  margin: 4px 4px 4px 0;
}
.btn:hover { background: #e2e8f5; }
.btn.utama { background: #2563EB; border-color: #2563EB; color: #fff; }
.btn.bahaya { color: #dc2626; }
.overlay {
  position: fixed; inset: 0;
  background: rgba(5, 10, 20, .55);
  display: none;
  align-items: center; justify-content: center;
  padding: 16px;
}
.overlay.tampil { display: flex; }
.modal {
  background: #fff; border-radius: 16px;
  padding: 24px; max-width: 380px; width: 100%;
}
.modal h2 { margin: 0 0 8px; font-size: 19px; }
.modal p { margin: 0 0 16px; color: #5b6b84; }
.modal-aksi { display: flex; gap: 10px; justify-content: flex-end; }
.toasts {
  position: fixed; bottom: 16px; right: 16px;
  display: flex; flex-direction: column; gap: 8px;
}
.toast {
  background: #17233b; color: #fff;
  padding: 12px 16px; border-radius: 10px;
  font-size: 14px; max-width: 300px;
  box-shadow: 0 8px 24px rgba(0,0,0,.25);
}
.toast.sukses { background: #059669; }
.toast.gagal { background: #dc2626; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// ---------- Toast ----------
// Buat elemen toast, tampilkan, lalu hapus sendiri setelah 3 detik.
function toast(pesan, jenis) {
  const el = document.createElement("div");
  el.className = "toast " + (jenis || "");
  el.textContent = pesan;
  document.getElementById("toasts").appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ---------- Modal ----------
// bukaModal(judul, isi, onYa): callback onYa jalan saat tombol
// "Ya, Lanjutkan" diklik. Tutup lewat tombol Batal, klik area
// gelap di luar modal, atau tombol Escape.
const overlay = document.getElementById("overlay");
let aksiYa = null;

function bukaModal(judul, isi, onYa) {
  document.getElementById("modalJudul").textContent = judul;
  document.getElementById("modalIsi").textContent = isi;
  aksiYa = onYa;
  overlay.classList.add("tampil");
}
function tutupModal() {
  overlay.classList.remove("tampil");
  aksiYa = null;
}

document.getElementById("btnBatal").onclick = tutupModal;
document.getElementById("btnYa").onclick = () => {
  if (aksiYa) aksiYa();
  tutupModal();
};
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) tutupModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") tutupModal();
});

// ---------- Contoh pemakaian ----------
document.getElementById("btnModal").onclick = () =>
  bukaModal("Simpan perubahan?", "Data yang diubah akan disimpan permanen.", () =>
    toast("Perubahan berhasil disimpan.", "sukses")
  );

document.getElementById("btnToast").onclick = () =>
  toast("Ini contoh toast sukses.", "sukses");

document.getElementById("btnHapus").onclick = () =>
  bukaModal("Hapus data ini?", "Tindakan ini tidak bisa dibatalkan.", () =>
    toast("Data berhasil dihapus.", "gagal")
  );`,
      },
    ],
  },
  {
    id: "seed_p_03",
    slug: "utilitas-javascript-format-rupiah-tanggal",
    owner: "seed_u_dimas",
    title: "Utilitas JavaScript: Format Rupiah, Tanggal & Potong Teks",
    language: "javascript",
    views: 231,
    likes: 14,
    likeShift: 2,
    createdDaysAgo: 29,
    createdHour: 4,
    updatedDaysAgo: 20,
    updatedHour: 6,
    files: [
      {
        name: "main.js",
        language: "javascript",
        content: `// Kumpulan fungsi kecil yang hampir selalu saya pakai ulang
// di project web: format uang, tanggal Indonesia, buat slug URL,
// potong teks panjang, dan huruf kapital di awal kata.
// Tinggal salin fungsi yang dibutuhkan.

// 1500000 -> "Rp1.500.000"
function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

// "2026-12-03" -> "3 Desember 2026"
function formatTanggal(iso) {
  const bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const [th, bl, tg] = iso.split("-").map(Number);
  return tg + " " + bulan[bl - 1] + " " + th;
}

// "Belajar JavaScript Itu Seru!" -> "belajar-javascript-itu-seru"
function buatSlug(teks) {
  return teks.toLowerCase().trim()
    .replace(/[^a-z0-9\\s-]/g, "")
    .replace(/\\s+/g, "-");
}

// potong teks + "..." bila lebih panjang dari batas
function potongTeks(teks, batas) {
  if (teks.length <= batas) return teks;
  return teks.slice(0, batas).trimEnd() + "...";
}

// "yuga adi kusuma" -> "Yuga Adi Kusuma"
function kapitalAwal(teks) {
  return teks.split(" ")
    .map((kata) => kata.charAt(0).toUpperCase() + kata.slice(1))
    .join(" ");
}

// acak isi array (Fisher-Yates), tidak mengubah array asal
function acakArray(arr) {
  const salinan = [...arr];
  for (let i = salinan.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [salinan[i], salinan[j]] = [salinan[j], salinan[i]];
  }
  return salinan;
}

// ---------- Contoh pemakaian ----------
console.log(formatRupiah(1500000));
console.log(formatRupiah(75000));
console.log(formatTanggal("2026-12-03"));
console.log(buatSlug("Belajar JavaScript Itu Seru!"));
console.log(potongTeks("Playground ini membantu saya belajar ngoding dari nol", 30));
console.log(kapitalAwal("yuga adi kusuma"));
console.log("Array asal : [1, 2, 3, 4, 5]");
console.log("Hasil acak : " + acakArray([1, 2, 3, 4, 5]).join(", "));`,
      },
    ],
  },
  {
    id: "seed_p_04",
    slug: "olah-data-array-groupby-unik-urut",
    owner: "seed_u_citra",
    title: "Olah Data Array: groupBy, Nilai Unik & Urutkan",
    language: "javascript",
    views: 187,
    likes: 11,
    likeShift: 3,
    createdDaysAgo: 27,
    createdHour: 8,
    updatedDaysAgo: 18,
    updatedHour: 2,
    files: [
      {
        name: "main.js",
        language: "javascript",
        content: `// Tiga operasi data yang paling sering dibutuhkan saat mengolah
// response API: mengelompokkan (groupBy), membuang duplikat,
// dan mengurutkan. Ditulis manual tanpa library supaya paham
// cara kerjanya.

const produk = [
  { nama: "Kopi Tubruk", kategori: "Minuman", harga: 18000, stok: 12 },
  { nama: "Teh Melati", kategori: "Minuman", harga: 12000, stok: 30 },
  { nama: "Roti Bakar", kategori: "Makanan", harga: 15000, stok: 8 },
  { nama: "Mie Goreng", kategori: "Makanan", harga: 20000, stok: 15 },
  { nama: "Es Kopi Susu", kategori: "Minuman", harga: 16000, stok: 0 },
  { nama: "Nasi Ayam", kategori: "Makanan", harga: 22000, stok: 20 },
];

// --- groupBy: { Minuman: [...], Makanan: [...] } ---
function groupBy(arr, kunci) {
  const hasil = {};
  for (const item of arr) {
    const k = item[kunci];
    if (!hasil[k]) hasil[k] = [];
    hasil[k].push(item);
  }
  return hasil;
}

const perKategori = groupBy(produk, "kategori");
for (const kategori of Object.keys(perKategori)) {
  console.log(kategori + ": " + perKategori[kategori].map((p) => p.nama).join(", "));
}

// --- nilai unik dari array biasa ---
const tagCampur = ["promo", "baru", "promo", "laris", "baru", "promo"];
const tagUnik = [...new Set(tagCampur)];
console.log("Tag unik: " + tagUnik.join(", "));

// --- filter + urutkan: produk termurah yang stoknya masih ada ---
const tersedia = produk
  .filter((p) => p.stok > 0)
  .sort((a, b) => a.harga - b.harga);
console.log("Termurah & tersedia: " + tersedia[0].nama + " (Rp" + tersedia[0].harga.toLocaleString("id-ID") + ")");

// --- total nilai persediaan per kategori (reduce) ---
for (const kategori of Object.keys(perKategori)) {
  const total = perKategori[kategori].reduce((t, p) => t + p.harga * p.stok, 0);
  console.log("Nilai stok " + kategori + ": Rp" + total.toLocaleString("id-ID"));
}`,
      },
    ],
  },
  {
    id: "seed_p_05",
    slug: "api-client-typescript-typed",
    owner: "seed_u_andika",
    title: "API Client TypeScript: Interface & Fungsi Typed",
    language: "typescript",
    views: 154,
    likes: 9,
    likeShift: 4,
    createdDaysAgo: 24,
    createdHour: 5,
    updatedDaysAgo: 15,
    updatedHour: 8,
    files: [
      {
        name: "main.ts",
        language: "typescript",
        content: `// Pola API client dengan TypeScript: bentuk data dinyatakan
// sebagai interface, jadi editor langsung protes kalau kita
// salah pakai field. Di aplikasi sungguhan, ganti DATA_CONTOH
// dengan fetch() ke server kamu.

interface Produk {
  id: number;
  nama: string;
  harga: number;
  stok: number;
  kategori: string;
}

interface HasilPencarian {
  total: number;
  data: Produk[];
}

// data contoh seolah-olah dari server
const DATA_CONTOH: Produk[] = [
  { id: 1, nama: "Kopi Tubruk 200g", harga: 18000, stok: 12, kategori: "Minuman" },
  { id: 2, nama: "Teh Melati 100g", harga: 12000, stok: 30, kategori: "Minuman" },
  { id: 3, nama: "Roti Bakar Coklat", harga: 15000, stok: 8, kategori: "Makanan" },
  { id: 4, nama: "Mie Goreng Spesial", harga: 20000, stok: 0, kategori: "Makanan" },
];

// Simulasi pemanggilan API (di dunia nyata: fetch + await)
function ambilProduk(): Promise<Produk[]> {
  return Promise.resolve(DATA_CONTOH);
}

function cariProduk(semua: Produk[], kata: string): HasilPencarian {
  const cocok = semua.filter((p) =>
    p.nama.toLowerCase().includes(kata.toLowerCase())
  );
  return { total: cocok.length, data: cocok };
}

function hanyaTersedia(semua: Produk[]): Produk[] {
  return semua.filter((p) => p.stok > 0);
}

function formatRupiah(angka: number): string {
  return "Rp" + angka.toLocaleString("id-ID");
}

async function main(): Promise<void> {
  const semua = await ambilProduk();
  console.log("Total produk dari API: " + semua.length);

  const hasil = cariProduk(semua, "kopi");
  console.log("Pencarian 'kopi': " + hasil.total + " ditemukan");
  for (const p of hasil.data) {
    console.log("- " + p.nama + " - " + formatRupiah(p.harga));
  }

  const tersedia = hanyaTersedia(semua);
  console.log("Stok tersedia: " + tersedia.length + " dari " + semua.length + " produk");
}

main();`,
      },
    ],
  },
  {
    id: "seed_p_06",
    slug: "generic-function-typescript-groupby-sortby",
    owner: "seed_u_nabila",
    title: "Generic Function TypeScript: groupBy & sortBy Aman-Tipe",
    language: "typescript",
    views: 118,
    likes: 7,
    likeShift: 5,
    createdDaysAgo: 22,
    createdHour: 6,
    updatedDaysAgo: 12,
    updatedHour: 4,
    files: [
      {
        name: "main.ts",
        language: "typescript",
        content: `// Fungsi generic bisa dipakai ulang untuk data apa pun tanpa
// kehilangan keamanan tipe: keyof T memastikan nama field yang
// dipakai memang ada di datanya.

interface Mahasiswa {
  nama: string;
  jurusan: string;
  ipk: number;
}

const mahasiswa: Mahasiswa[] = [
  { nama: "Rina", jurusan: "Informatika", ipk: 3.75 },
  { nama: "Budi", jurusan: "Sistem Informasi", ipk: 3.40 },
  { nama: "Sari", jurusan: "Informatika", ipk: 3.90 },
  { nama: "Andi", jurusan: "Informatika", ipk: 3.20 },
  { nama: "Dewi", jurusan: "Sistem Informasi", ipk: 3.85 },
];

// Kelompokkan array berdasarkan salah satu field-nya
function groupBy<T>(arr: T[], kunci: keyof T): Record<string, T[]> {
  const hasil: Record<string, T[]> = {};
  for (const item of arr) {
    const k = String(item[kunci]);
    if (!hasil[k]) hasil[k] = [];
    hasil[k].push(item);
  }
  return hasil;
}

// Urutkan berdasarkan field angka, naik atau turun
function sortBy<T>(arr: T[], kunci: keyof T, turun: boolean = false): T[] {
  const salinan = [...arr];
  salinan.sort((a, b) => {
    const beda = Number(a[kunci]) - Number(b[kunci]);
    return turun ? -beda : beda;
  });
  return salinan;
}

// Ambil satu nilai dari tiap item (seperti pluck di library)
function pluck<T, K extends keyof T>(arr: T[], kunci: K): T[K][] {
  return arr.map((item) => item[kunci]);
}

const perJurusan = groupBy(mahasiswa, "jurusan");
for (const jurusan of Object.keys(perJurusan)) {
  console.log(jurusan + ": " + pluck(perJurusan[jurusan], "nama").join(", "));
}

console.log("IPK tertinggi: " + sortBy(mahasiswa, "ipk", true)[0].nama);
console.log("Semua nama: " + pluck(mahasiswa, "nama").join(", "));`,
      },
    ],
  },
  {
    id: "seed_p_07",
    slug: "konversi-csv-ke-json-python",
    owner: "seed_u_bagus",
    title: "Konversi CSV ke JSON dengan Python",
    language: "python",
    views: 205,
    likes: 12,
    likeShift: 6,
    createdDaysAgo: 26,
    createdHour: 2,
    updatedDaysAgo: 16,
    updatedHour: 7,
    files: [
      {
        name: "main.py",
        language: "python",
        content: `# Konversi CSV <-> JSON hanya dengan library bawaan Python.
# Di project sungguhan, ganti teks contoh di bawah dengan
# open("data.csv") / open("data.json", "w").

import csv
import io
import json

csv_teks = """nama,kota,nilai
Budi,Surabaya,85
Sari,Sidoarjo,92
Andi,Surabaya,74
Dewi,Gresik,88
Rina,Sidoarjo,67"""

# --- CSV -> daftar dict ---
pembaca = csv.DictReader(io.StringIO(csv_teks))
data = []
for baris in pembaca:
    # kolom angka masih berupa teks, ubah ke int
    baris["nilai"] = int(baris["nilai"])
    data.append(baris)

print("Hasil CSV -> JSON:")
print(json.dumps(data, indent=2))

# --- JSON -> CSV ---
print()
print("Hasil JSON -> CSV:")
keluaran = io.StringIO()
penulis = csv.DictWriter(keluaran, fieldnames=["nama", "kota", "nilai"])
penulis.writeheader()
penulis.writerows(data)
print(keluaran.getvalue())

# --- bonus: saring data hasil konversi ---
lulus = [d for d in data if d["nilai"] >= 80]
print("Nilai 80 ke atas:", ", ".join(d["nama"] for d in lulus))`,
      },
    ],
  },
  {
    id: "seed_p_08",
    slug: "analisis-data-penjualan-python",
    owner: "seed_u_dewi",
    title: "Analisis Data Penjualan: Total, Rata-rata & Terlaris",
    language: "python",
    views: 176,
    likes: 10,
    likeShift: 7,
    createdDaysAgo: 23,
    createdHour: 9,
    updatedDaysAgo: 14,
    updatedHour: 3,
    files: [
      {
        name: "main.py",
        language: "python",
        content: `# Analisis data penjualan sederhana: total omzet, rata-rata
# per transaksi, produk terlaris, dan omzet per kategori.
# Pola yang sama bisa dipakai untuk data nilai, stok, dll.

from statistics import mean, median
from collections import Counter

penjualan = [
    {"produk": "Kopi Tubruk", "kategori": "Minuman", "qty": 3, "harga": 18000},
    {"produk": "Teh Melati", "kategori": "Minuman", "qty": 2, "harga": 12000},
    {"produk": "Roti Bakar", "kategori": "Makanan", "qty": 5, "harga": 15000},
    {"produk": "Kopi Tubruk", "kategori": "Minuman", "qty": 1, "harga": 18000},
    {"produk": "Mie Goreng", "kategori": "Makanan", "qty": 4, "harga": 20000},
    {"produk": "Roti Bakar", "kategori": "Makanan", "qty": 2, "harga": 15000},
    {"produk": "Es Teh", "kategori": "Minuman", "qty": 6, "harga": 8000},
]

def rupiah(n):
    return "Rp" + format(n, ",").replace(",", ".")

# total omzet & nilai tiap transaksi
nilai_transaksi = [p["qty"] * p["harga"] for p in penjualan]
total = sum(nilai_transaksi)
print("Total omzet       :", rupiah(total))
print("Jumlah transaksi  :", len(penjualan))
print("Rata-rata/transaksi:", rupiah(round(mean(nilai_transaksi))))
print("Median transaksi  :", rupiah(median(nilai_transaksi)))

# produk terlaris berdasarkan qty (Counter menjumlah per produk)
qty_produk = Counter()
for p in penjualan:
    qty_produk[p["produk"]] += p["qty"]
print()
print("Produk terlaris:")
for produk, qty in qty_produk.most_common(3):
    print(f"  {produk}: {qty} terjual")

# omzet per kategori
print()
print("Omzet per kategori:")
per_kategori = {}
for p in penjualan:
    per_kategori[p["kategori"]] = per_kategori.get(p["kategori"], 0) + p["qty"] * p["harga"]
for kategori, omzet in sorted(per_kategori.items(), key=lambda x: -x[1]):
    print(f"  {kategori}: {rupiah(omzet)}")`,
      },
    ],
  },
  {
    id: "seed_p_09",
    slug: "query-join-ranking-nilai-per-kelas",
    owner: "seed_u_fajar",
    title: "Query SQL: Rekap & Ranking Nilai per Kelas",
    language: "sql",
    views: 148,
    likes: 8,
    likeShift: 8,
    createdDaysAgo: 21,
    createdHour: 4,
    updatedDaysAgo: 11,
    updatedHour: 6,
    files: [
      {
        name: "query.sql",
        language: "sql",
        content: `-- Playground ini menyediakan tabel contoh "siswa"
-- (kolom: id, nama, kelas, nilai).
-- Tiga query yang paling sering dipakai untuk rekap nilai:

-- 1) Statistik per kelas: jumlah siswa, rata-rata,
--    nilai tertinggi & terendah
SELECT
  kelas,
  COUNT(*) AS jumlah_siswa,
  ROUND(AVG(nilai), 1) AS rata_rata,
  MAX(nilai) AS tertinggi,
  MIN(nilai) AS terendah
FROM siswa
GROUP BY kelas
ORDER BY rata_rata DESC;

-- 2) Siswa di atas rata-rata keseluruhan
SELECT nama, kelas, nilai
FROM siswa
WHERE nilai > (SELECT AVG(nilai) FROM siswa)
ORDER BY nilai DESC;

-- 3) Ranking siswa di dalam kelasnya masing-masing
--    (dihitung dengan subquery: 1 + jumlah teman sekelas
--    yang nilainya lebih tinggi)
SELECT
  nama,
  kelas,
  nilai,
  1 + (
    SELECT COUNT(*)
    FROM siswa AS lain
    WHERE lain.kelas = s.kelas AND lain.nilai > s.nilai
  ) AS peringkat
FROM siswa AS s
ORDER BY kelas, peringkat;`,
      },
    ],
  },
  {
    id: "seed_p_10",
    slug: "crud-perpustakaan-sql-buat-tabel-join",
    owner: "seed_u_putri",
    title: "CRUD Perpustakaan: Buat Tabel, Isi Data & JOIN",
    language: "sql",
    views: 121,
    likes: 7,
    likeShift: 9,
    createdDaysAgo: 19,
    createdHour: 6,
    updatedDaysAgo: 10,
    updatedHour: 8,
    files: [
      {
        name: "query.sql",
        language: "sql",
        content: `-- Contoh lengkap satu alur database perpustakaan:
-- buat tabel -> isi data -> ambil dengan JOIN.
-- Semua perintah dijalankan berurutan dari atas.

CREATE TABLE buku (
  id INTEGER PRIMARY KEY,
  judul TEXT,
  penulis TEXT,
  stok INTEGER
);

CREATE TABLE anggota (
  id INTEGER PRIMARY KEY,
  nama TEXT,
  kelas TEXT
);

CREATE TABLE peminjaman (
  id INTEGER PRIMARY KEY,
  buku_id INTEGER,
  anggota_id INTEGER,
  tanggal TEXT,
  kembali INTEGER
);

INSERT INTO buku VALUES
  (1, 'Laskar Pelangi', 'Andrea Hirata', 3),
  (2, 'Bumi Manusia', 'Pramoedya', 2),
  (3, 'Filosofi Teras', 'Henry Manampiring', 5),
  (4, 'Atomic Habits', 'James Clear', 4);

INSERT INTO anggota VALUES
  (1, 'Budi', '10A'),
  (2, 'Sari', '10A'),
  (3, 'Andi', '10B');

INSERT INTO peminjaman VALUES
  (1, 1, 1, '2026-11-20', 1),
  (2, 3, 1, '2026-11-25', 0),
  (3, 2, 2, '2026-11-26', 0),
  (4, 4, 3, '2026-11-27', 1);

-- Daftar pinjaman yang belum kembali, lengkap dengan
-- nama anggota dan judul buku (hasil JOIN tiga tabel)
SELECT a.nama, b.judul, p.tanggal
FROM peminjaman AS p
JOIN anggota AS a ON a.id = p.anggota_id
JOIN buku AS b ON b.id = p.buku_id
WHERE p.kembali = 0
ORDER BY p.tanggal;

-- Berapa kali tiap buku pernah dipinjam
SELECT b.judul, COUNT(p.id) AS kali_dipinjam
FROM buku AS b
LEFT JOIN peminjaman AS p ON p.buku_id = b.id
GROUP BY b.judul
ORDER BY kali_dipinjam DESC;`,
      },
    ],
  },
  {
    id: "seed_p_11",
    slug: "contoh-response-api-toko-online-json",
    owner: "seed_u_eko",
    title: "Contoh Response API Toko Online (Produk + Pagination)",
    language: "json",
    views: 96,
    likes: 5,
    likeShift: 10,
    createdDaysAgo: 16,
    createdHour: 3,
    updatedDaysAgo: 9,
    updatedHour: 5,
    files: [
      {
        name: "data.json",
        language: "json",
        content: `{
  "status": "success",
  "message": "Daftar produk berhasil diambil",
  "data": [
    {
      "id": 101,
      "nama": "Kopi Tubruk 200g",
      "slug": "kopi-tubruk-200g",
      "harga": 18000,
      "hargaCoret": 24000,
      "stok": 12,
      "kategori": { "id": 1, "nama": "Minuman" },
      "rating": 4.8,
      "terjual": 152,
      "gambar": "https://contoh-toko.id/img/kopi-tubruk.jpg",
      "aktif": true
    },
    {
      "id": 102,
      "nama": "Teh Melati 100g",
      "slug": "teh-melati-100g",
      "harga": 12000,
      "hargaCoret": null,
      "stok": 30,
      "kategori": { "id": 1, "nama": "Minuman" },
      "rating": 4.6,
      "terjual": 98,
      "gambar": "https://contoh-toko.id/img/teh-melati.jpg",
      "aktif": true
    },
    {
      "id": 103,
      "nama": "Roti Bakar Coklat",
      "slug": "roti-bakar-coklat",
      "harga": 15000,
      "hargaCoret": null,
      "stok": 0,
      "kategori": { "id": 2, "nama": "Makanan" },
      "rating": 4.9,
      "terjual": 210,
      "gambar": "https://contoh-toko.id/img/roti-bakar.jpg",
      "aktif": false
    }
  ],
  "meta": {
    "halaman": 1,
    "perHalaman": 10,
    "totalData": 57,
    "totalHalaman": 6
  }
}`,
      },
    ],
  },
  {
    id: "seed_p_12",
    slug: "struktur-konfigurasi-aplikasi-json",
    owner: "seed_u_rina",
    title: "Struktur Konfigurasi Aplikasi dalam JSON",
    language: "json",
    views: 74,
    likes: 4,
    likeShift: 0,
    createdDaysAgo: 13,
    createdHour: 7,
    updatedDaysAgo: 6,
    updatedHour: 2,
    files: [
      {
        name: "data.json",
        language: "json",
        content: `{
  "aplikasi": {
    "nama": "TokoKita",
    "versi": "1.4.0",
    "lingkungan": "production",
    "bahasaDefault": "id",
    "zonaWaktu": "Asia/Jakarta"
  },
  "server": {
    "host": "0.0.0.0",
    "port": 3000,
    "urlPublik": "https://tokokita.contoh.id"
  },
  "database": {
    "jenis": "postgresql",
    "host": "localhost",
    "port": 5432,
    "nama": "tokokita_db",
    "poolMaks": 10
  },
  "fitur": {
    "pembayaranQris": true,
    "pembayaranTransfer": true,
    "modePemeliharaan": false,
    "daftarDenganGoogle": true,
    "komentarProduk": false
  },
  "tampilan": {
    "tema": "terang",
    "warnaUtama": "#2563EB",
    "produkPerHalaman": 12,
    "tampilkanRating": true
  },
  "email": {
    "pengirim": "TokoKita <halo@tokokita.contoh.id>",
    "balasanKe": "cs@tokokita.contoh.id",
    "templateAktif": ["selamat-datang", "bukti-bayar", "pesanan-dikirim"]
  }
}`,
      },
    ],
  },
  {
    id: "seed_p_13",
    slug: "utilitas-php-rupiah-tanggal-slug",
    owner: "seed_u_rizky",
    title: "Utilitas PHP: Format Rupiah, Tanggal Indo & Slug",
    language: "php",
    views: 163,
    likes: 9,
    likeShift: 1,
    createdDaysAgo: 25,
    createdHour: 5,
    updatedDaysAgo: 13,
    updatedHour: 4,
    files: [
      {
        name: "index.php",
        language: "php",
        content: `<?php
// Kumpulan fungsi PHP yang paling sering saya pakai ulang:
// format uang, tanggal Bahasa Indonesia, slug untuk URL,
// potong teks, dan validasi email sederhana.

// 1500000 -> "Rp1.500.000"
function rupiah(int $angka): string {
    return "Rp" . number_format($angka, 0, ",", ".");
}

// "2026-12-03" -> "3 Desember 2026"
function tanggalIndo(string $iso): string {
    $bulan = [1 => "Januari", "Februari", "Maret", "April", "Mei", "Juni",
              "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    $t = strtotime($iso);
    return date("j", $t) . " " . $bulan[(int) date("n", $t)] . " " . date("Y", $t);
}

// "Belajar PHP Itu Seru!" -> "belajar-php-itu-seru"
function slug(string $teks): string {
    $teks = strtolower(trim($teks));
    $teks = preg_replace("/[^a-z0-9\\s-]/", "", $teks);
    return preg_replace("/\\s+/", "-", $teks);
}

function potongTeks(string $teks, int $batas): string {
    if (strlen($teks) <= $batas) return $teks;
    return rtrim(substr($teks, 0, $batas)) . "...";
}

function emailValid(string $email): bool {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

// ---------- Contoh pemakaian ----------
echo rupiah(1500000) . PHP_EOL;
echo rupiah(75000) . PHP_EOL;
echo tanggalIndo("2026-12-03") . PHP_EOL;
echo slug("Belajar PHP Itu Seru!") . PHP_EOL;
echo potongTeks("Playground ini membantu saya belajar dari nol", 26) . PHP_EOL;
echo "halo@mail.id valid? " . (emailValid("halo@mail.id") ? "ya" : "tidak") . PHP_EOL;
echo "bukan-email valid? " . (emailValid("bukan-email") ? "ya" : "tidak") . PHP_EOL;`,
      },
    ],
  },
  {
    id: "seed_p_14",
    slug: "oop-php-kelas-produk-keranjang",
    owner: "seed_u_salsa",
    title: "OOP PHP: Kelas Produk & Keranjang Belanja",
    language: "php",
    views: 137,
    likes: 8,
    likeShift: 2,
    createdDaysAgo: 20,
    createdHour: 8,
    updatedDaysAgo: 11,
    updatedHour: 9,
    files: [
      {
        name: "index.php",
        language: "php",
        content: `<?php
// Contoh OOP PHP untuk toko kecil: kelas Produk dan kelas
// Keranjang yang bisa menambah item, menghitung subtotal,
// memberi diskon persen, dan mencetak struk sederhana.

class Produk {
    public function __construct(
        public string $nama,
        public int $harga,
        public int $stok
    ) {}

    public function rupiah(int $angka): string {
        return "Rp" . number_format($angka, 0, ",", ".");
    }
}

class Keranjang {
    // isi: [Produk, qty][]
    private array $isi = [];

    public function tambah(Produk $p, int $qty): void {
        if ($qty > $p->stok) {
            echo "Stok " . $p->nama . " tidak cukup!" . PHP_EOL;
            return;
        }
        $this->isi[] = [$p, $qty];
    }

    public function subtotal(): int {
        $total = 0;
        foreach ($this->isi as [$p, $qty]) {
            $total += $p->harga * $qty;
        }
        return $total;
    }

    public function totalSetelahDiskon(int $persen): int {
        return (int) round($this->subtotal() * (100 - $persen) / 100);
    }

    public function struk(int $diskonPersen = 0): void {
        foreach ($this->isi as [$p, $qty]) {
            echo $p->nama . " x" . $qty . " = " . $p->rupiah($p->harga * $qty) . PHP_EOL;
        }
        echo "Subtotal : " . $p->rupiah($this->subtotal()) . PHP_EOL;
        if ($diskonPersen > 0) {
            echo "Diskon   : " . $diskonPersen . "%" . PHP_EOL;
            echo "Total    : " . $p->rupiah($this->totalSetelahDiskon($diskonPersen)) . PHP_EOL;
        }
    }
}

$kopi = new Produk("Kopi Tubruk", 18000, 10);
$roti = new Produk("Roti Bakar", 15000, 5);
$teh  = new Produk("Teh Melati", 12000, 20);

$keranjang = new Keranjang();
$keranjang->tambah($kopi, 2);
$keranjang->tambah($roti, 1);
$keranjang->tambah($teh, 99);   // stok kurang -> ditolak
$keranjang->struk(10);          // diskon 10%`,
      },
    ],
  },
  {
    id: "seed_p_15",
    slug: "oop-java-sistem-perpustakaan",
    owner: "seed_u_bagus",
    title: "OOP Java: Sistem Perpustakaan Sederhana",
    language: "java",
    views: 129,
    likes: 7,
    likeShift: 3,
    createdDaysAgo: 18,
    createdHour: 4,
    updatedDaysAgo: 9,
    updatedHour: 7,
    files: [
      {
        name: "Main.java",
        language: "java",
        content: `// Sistem perpustakaan mini dengan tiga kelas: Buku, Anggota,
// dan Perpustakaan (pengelola). Contoh OOP Java yang utuh:
// enkapsulasi, ArrayList, dan pencarian data.

import java.util.ArrayList;

class Buku {
    String judul;
    String penulis;
    boolean dipinjam;

    Buku(String judul, String penulis) {
        this.judul = judul;
        this.penulis = penulis;
        this.dipinjam = false;
    }
}

class Anggota {
    String nama;
    ArrayList<Buku> pinjaman = new ArrayList<>();

    Anggota(String nama) {
        this.nama = nama;
    }
}

class Perpustakaan {
    ArrayList<Buku> daftarBuku = new ArrayList<>();

    void tambahBuku(Buku b) {
        daftarBuku.add(b);
    }

    Buku cariBuku(String judul) {
        for (Buku b : daftarBuku) {
            if (b.judul.equalsIgnoreCase(judul)) return b;
        }
        return null;
    }

    void pinjam(Anggota a, String judul) {
        Buku b = cariBuku(judul);
        if (b == null) {
            System.out.println("Buku \\"" + judul + "\\" tidak ditemukan.");
        } else if (b.dipinjam) {
            System.out.println("\\"" + judul + "\\" sedang dipinjam orang lain.");
        } else {
            b.dipinjam = true;
            a.pinjaman.add(b);
            System.out.println(a.nama + " meminjam \\"" + judul + "\\".");
        }
    }

    void tampilkanStatus() {
        System.out.println("--- Status koleksi ---");
        for (Buku b : daftarBuku) {
            System.out.println(b.judul + " - " + b.penulis
                + (b.dipinjam ? " [dipinjam]" : " [tersedia]"));
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Perpustakaan perpus = new Perpustakaan();
        perpus.tambahBuku(new Buku("Laskar Pelangi", "Andrea Hirata"));
        perpus.tambahBuku(new Buku("Bumi Manusia", "Pramoedya"));
        perpus.tambahBuku(new Buku("Atomic Habits", "James Clear"));

        Anggota budi = new Anggota("Budi");
        Anggota sari = new Anggota("Sari");

        perpus.pinjam(budi, "Laskar Pelangi");
        perpus.pinjam(sari, "Laskar Pelangi");   // sudah dipinjam
        perpus.pinjam(sari, "Atomic Habits");
        perpus.pinjam(budi, "Buku Gaib");        // tidak ada

        System.out.println();
        perpus.tampilkanStatus();
    }
}`,
      },
    ],
  },
  {
    id: "seed_p_16",
    slug: "java-arraylist-hashmap-nilai-mahasiswa",
    owner: "seed_u_citra",
    title: "Java: Kelola Nilai dengan ArrayList & HashMap",
    language: "java",
    views: 104,
    likes: 6,
    likeShift: 4,
    createdDaysAgo: 15,
    createdHour: 6,
    updatedDaysAgo: 7,
    updatedHour: 3,
    files: [
      {
        name: "Main.java",
        language: "java",
        content: `// Dua struktur data Java yang paling sering dipakai:
// ArrayList untuk daftar berurutan dan HashMap untuk
// pasangan kunci-nilai. Contoh: data nilai mahasiswa.

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        // HashMap: nama mahasiswa -> nilai
        Map<String, Integer> nilai = new HashMap<>();
        nilai.put("Rina", 88);
        nilai.put("Budi", 74);
        nilai.put("Sari", 95);
        nilai.put("Andi", 67);
        nilai.put("Dewi", 91);

        // rata-rata dari semua nilai
        int total = 0;
        for (int n : nilai.values()) total += n;
        double rata = (double) total / nilai.size();
        System.out.printf("Rata-rata kelas: %.1f%n", rata);

        // nilai tertinggi
        String terbaik = "";
        int maks = -1;
        for (Map.Entry<String, Integer> e : nilai.entrySet()) {
            if (e.getValue() > maks) {
                maks = e.getValue();
                terbaik = e.getKey();
            }
        }
        System.out.println("Nilai tertinggi: " + terbaik + " (" + maks + ")");

        // ArrayList: saring yang lulus (nilai >= 75), urutkan nama
        ArrayList<String> lulus = new ArrayList<>();
        for (Map.Entry<String, Integer> e : nilai.entrySet()) {
            if (e.getValue() >= 75) lulus.add(e.getKey());
        }
        lulus.sort(null);
        System.out.println("Lulus: " + String.join(", ", lulus));
        System.out.println("Tidak lulus: " + (nilai.size() - lulus.size()) + " orang");
    }
}`,
      },
    ],
  },
  {
    id: "seed_p_17",
    slug: "c-struct-data-mahasiswa",
    owner: "seed_u_fajar",
    title: "C: Data Mahasiswa dengan Struct & Array",
    language: "c",
    views: 112,
    likes: 6,
    likeShift: 5,
    createdDaysAgo: 17,
    createdHour: 5,
    updatedDaysAgo: 8,
    updatedHour: 6,
    files: [
      {
        name: "main.c",
        language: "c",
        content: `// Mengelola data mahasiswa memakai struct + array di C:
// tampilkan tabel, cari berdasarkan nama, hitung rata-rata
// IPK, dan tentukan predikat kelulusan sederhana.

#include <stdio.h>
#include <string.h>

#define MAKS 50

struct Mahasiswa {
    char nama[40];
    char jurusan[30];
    float ipk;
};

void tampilkan(struct Mahasiswa m[], int n) {
    printf("%-12s %-20s %s\\n", "Nama", "Jurusan", "IPK");
    printf("--------------------------------------\\n");
    for (int i = 0; i < n; i++) {
        printf("%-12s %-20s %.2f\\n", m[i].nama, m[i].jurusan, m[i].ipk);
    }
}

struct Mahasiswa* cari(struct Mahasiswa m[], int n, const char* nama) {
    for (int i = 0; i < n; i++) {
        if (strcmp(m[i].nama, nama) == 0) return &m[i];
    }
    return NULL;
}

int main() {
    struct Mahasiswa data[MAKS] = {
        {"Rina",  "Informatika",      3.75f},
        {"Budi",  "Sistem Informasi", 3.40f},
        {"Sari",  "Informatika",      3.90f},
        {"Andi",  "Teknik Elektro",   3.15f},
        {"Dewi",  "Sistem Informasi", 3.85f},
    };
    int n = 5;

    tampilkan(data, n);

    float total = 0;
    for (int i = 0; i < n; i++) total += data[i].ipk;
    printf("\\nRata-rata IPK: %.2f\\n", total / n);

    struct Mahasiswa* hasil = cari(data, n, "Sari");
    if (hasil != NULL) {
        printf("Ditemukan: %s, %s, IPK %.2f\\n",
               hasil->nama, hasil->jurusan, hasil->ipk);
    }

    int cumlaude = 0;
    for (int i = 0; i < n; i++) {
        if (data[i].ipk >= 3.50f) cumlaude++;
    }
    printf("Predikat cumlaude (IPK >= 3.50): %d orang\\n", cumlaude);
    return 0;
}`,
      },
    ],
  },
  {
    id: "seed_p_18",
    slug: "c-toolkit-string-balik-vokal-palindrom",
    owner: "seed_u_dimas",
    title: "C: Toolkit String — Balik Kata, Vokal & Palindrom",
    language: "c",
    views: 88,
    likes: 5,
    likeShift: 6,
    createdDaysAgo: 12,
    createdHour: 8,
    updatedDaysAgo: 5,
    updatedHour: 4,
    files: [
      {
        name: "main.c",
        language: "c",
        content: `// Kumpulan fungsi string di C yang sering jadi bahan latihan
// dan tugas: membalik kata, menghitung huruf vokal, dan
// memeriksa palindrom (dibaca sama dari dua arah).

#include <stdio.h>
#include <string.h>
#include <ctype.h>

void balikKata(const char* asal, char* hasil) {
    int len = strlen(asal);
    for (int i = 0; i < len; i++) {
        hasil[i] = asal[len - 1 - i];
    }
    hasil[len] = '\\0';
}

int hitungVokal(const char* teks) {
    int jumlah = 0;
    for (int i = 0; teks[i] != '\\0'; i++) {
        char c = tolower(teks[i]);
        if (c == 'a' || c == 'i' || c == 'u' || c == 'e' || c == 'o') {
            jumlah++;
        }
    }
    return jumlah;
}

int palindrom(const char* teks) {
    int kiri = 0;
    int kanan = strlen(teks) - 1;
    while (kiri < kanan) {
        if (tolower(teks[kiri]) != tolower(teks[kanan])) return 0;
        kiri++;
        kanan--;
    }
    return 1;
}

int main() {
    char terbalik[100];

    balikKata("playground", terbalik);
    printf("Balik 'playground' : %s\\n", terbalik);
    printf("Vokal 'Belajar Bahasa C' : %d huruf\\n", hitungVokal("Belajar Bahasa C"));
    printf("'katak' palindrom? %s\\n", palindrom("katak") ? "ya" : "tidak");
    printf("'malam' palindrom? %s\\n", palindrom("malam") ? "ya" : "tidak");
    printf("'program' palindrom? %s\\n", palindrom("program") ? "ya" : "tidak");
    return 0;
}`,
      },
    ],
  },
  {
    id: "seed_p_19",
    slug: "cpp-oop-kelas-rekening-bank",
    owner: "seed_u_andika",
    title: "OOP C++: Kelas Rekening Bank (Setor, Tarik, Riwayat)",
    language: "cpp",
    views: 99,
    likes: 6,
    likeShift: 7,
    createdDaysAgo: 14,
    createdHour: 4,
    updatedDaysAgo: 6,
    updatedHour: 8,
    files: [
      {
        name: "main.cpp",
        language: "cpp",
        content: `// Contoh OOP C++ yang utuh: kelas Rekening dengan saldo
// terenkapsulasi (private), method setor/tarik yang aman,
// dan riwayat transaksi disimpan di vector.

#include <iostream>
#include <string>
#include <vector>
using namespace std;

class Rekening {
private:
    string pemilik;
    long saldo;
    vector<string> riwayat;

public:
    Rekening(string nama, long saldoAwal) {
        pemilik = nama;
        saldo = saldoAwal;
    }

    void setor(long jumlah) {
        if (jumlah <= 0) {
            cout << "Jumlah setor harus lebih dari 0." << endl;
            return;
        }
        saldo += jumlah;
        riwayat.push_back("Setor  +" + to_string(jumlah));
        cout << "Setor berhasil: +" << jumlah << endl;
    }

    void tarik(long jumlah) {
        if (jumlah > saldo) {
            cout << "Saldo tidak cukup untuk tarik " << jumlah << "!" << endl;
            return;
        }
        saldo -= jumlah;
        riwayat.push_back("Tarik  -" + to_string(jumlah));
        cout << "Tarik berhasil: -" << jumlah << endl;
    }

    void cetakInfo() {
        cout << "Rekening: " << pemilik << endl;
        cout << "Saldo   : " << saldo << endl;
        cout << "Riwayat :" << endl;
        for (string r : riwayat) {
            cout << "  " << r << endl;
        }
    }
};

int main() {
    Rekening r("Yuga", 500000);
    r.setor(250000);
    r.tarik(100000);
    r.tarik(999999);   // melebihi saldo -> ditolak
    cout << endl;
    r.cetakInfo();
    return 0;
}`,
      },
    ],
  },
  {
    id: "seed_p_20",
    slug: "cpp-statistik-nilai-vector-map-stl",
    owner: "seed_u_nabila",
    title: "C++: Statistik Nilai dengan Vector & Map (STL)",
    language: "cpp",
    views: 81,
    likes: 5,
    likeShift: 8,
    createdDaysAgo: 11,
    createdHour: 6,
    updatedDaysAgo: 4,
    updatedHour: 5,
    files: [
      {
        name: "main.cpp",
        language: "cpp",
        content: `// Memakai dua kontainer STL yang paling berguna:
// vector untuk daftar nilai dan map untuk menghitung
// frekuensi. Hasilnya: rata-rata, median, nilai terbanyak
// (modus), dan distribusi predikat huruf.

#include <iostream>
#include <vector>
#include <map>
#include <algorithm>
using namespace std;

char predikat(int nilai) {
    if (nilai >= 85) return 'A';
    if (nilai >= 70) return 'B';
    if (nilai >= 55) return 'C';
    return 'D';
}

int main() {
    vector<int> nilai = {85, 92, 74, 88, 67, 95, 79, 81, 88, 92, 88, 60};

    // rata-rata
    int total = 0;
    for (int n : nilai) total += n;
    cout << "Rata-rata: " << (double) total / nilai.size() << endl;

    // median (urutkan dulu, ambil nilai tengah)
    sort(nilai.begin(), nilai.end());
    int tengah = nilai[nilai.size() / 2];
    cout << "Median   : " << tengah << endl;

    // frekuensi dengan map -> modus
    map<int, int> frekuensi;
    for (int n : nilai) frekuensi[n]++;
    int modus = 0, terbanyak = 0;
    for (auto& p : frekuensi) {
        if (p.second > terbanyak) {
            terbanyak = p.second;
            modus = p.first;
        }
    }
    cout << "Modus    : " << modus << " (muncul " << terbanyak << "x)" << endl;

    // distribusi predikat
    map<char, int> perPredikat;
    for (int n : nilai) perPredikat[predikat(n)]++;
    cout << "Predikat : ";
    for (auto& p : perPredikat) {
        cout << p.first << "=" << p.second << " ";
    }
    cout << endl;
    return 0;
}`,
      },
    ],
  },
  {
    id: "seed_p_21",
    slug: "go-goroutine-channel-proses-paralel",
    owner: "seed_u_eko",
    title: "Go: Proses Paralel dengan Goroutine & Channel",
    language: "go",
    views: 117,
    likes: 7,
    likeShift: 9,
    createdDaysAgo: 15,
    createdHour: 3,
    updatedDaysAgo: 7,
    updatedHour: 6,
    files: [
      {
        name: "main.go",
        language: "go",
        content: `// Kekuatan utama Go: menjalankan banyak pekerjaan sekaligus
// dengan goroutine, lalu mengumpulkan hasilnya lewat channel.
// Contoh: 5 "pekerja" memproses antrean tugas secara paralel.

package main

import (
	"fmt"
	"sync"
	"time"
)

// pekerja mengambil nomor tugas dari channel tugas, mengolahnya,
// lalu mengirim hasil ke channel hasil.
func pekerja(id int, tugas <-chan int, hasil chan<- string, wg *sync.WaitGroup) {
	defer wg.Done()
	for nomor := range tugas {
		// pura-pura bekerja (tugas asli: hitung, baca file, dll.)
		time.Sleep(100 * time.Millisecond)
		hasil <- fmt.Sprintf("Pekerja %d selesai tugas %d", id, nomor)
	}
}

func main() {
	mulai := time.Now()

	tugas := make(chan int, 10)
	hasil := make(chan string, 10)

	// jalankan 3 pekerja secara bersamaan
	var wg sync.WaitGroup
	for i := 1; i <= 3; i++ {
		wg.Add(1)
		go pekerja(i, tugas, hasil, &wg)
	}

	// kirim 6 tugas lalu tutup channel-nya
	for t := 1; t <= 6; t++ {
		tugas <- t
	}
	close(tugas)

	// tunggu semua pekerja selesai, lalu tutup channel hasil
	go func() {
		wg.Wait()
		close(hasil)
	}()

	// terima semua hasil
	for h := range hasil {
		fmt.Println(h)
	}

	fmt.Printf("Semua tugas selesai dalam %v\\n", time.Since(mulai).Round(time.Millisecond))
}`,
      },
    ],
  },
  {
    id: "seed_p_22",
    slug: "go-json-encode-data-produk",
    owner: "seed_u_rina",
    title: "Go: Encode/Decode JSON Data Produk & Keranjang",
    language: "go",
    views: 93,
    likes: 5,
    likeShift: 10,
    createdDaysAgo: 10,
    createdHour: 7,
    updatedDaysAgo: 3,
    updatedHour: 4,
    files: [
      {
        name: "main.go",
        language: "go",
        content: `// Bekerja dengan JSON di Go memakai struct + tag json:
// Marshal mengubah struct menjadi JSON (untuk dikirim ke
// API), Unmarshal sebaliknya. Pola dasar semua API di Go.

package main

import (
	"encoding/json"
	"fmt"
)

type Produk struct {
	ID    int    \`json:"id"\`
	Nama  string \`json:"nama"\`
	Harga int    \`json:"harga"\`
	Stok  int    \`json:"stok"\`
}

func rupiah(n int) string {
	// format ribuan sederhana: 18000 -> "Rp18.000"
	s := fmt.Sprintf("%d", n)
	hasil := ""
	for i, c := range s {
		if i > 0 && (len(s)-i)%3 == 0 {
			hasil += "."
		}
		hasil += string(c)
	}
	return "Rp" + hasil
}

func main() {
	// --- Marshal: struct -> JSON ---
	produk := Produk{ID: 101, Nama: "Kopi Tubruk 200g", Harga: 18000, Stok: 12}
	dataJSON, _ := json.MarshalIndent(produk, "", "  ")
	fmt.Println("Hasil Marshal:")
	fmt.Println(string(dataJSON))

	// --- Unmarshal: JSON -> struct ---
	teks := \`{"id":102,"nama":"Teh Melati 100g","harga":12000,"stok":30}\`
	var p2 Produk
	json.Unmarshal([]byte(teks), &p2)
	fmt.Println()
	fmt.Println("Hasil Unmarshal:", p2.Nama, "-", rupiah(p2.Harga))

	// --- Daftar produk + hitung total keranjang ---
	keranjang := []Produk{produk, p2, {ID: 103, Nama: "Roti Bakar", Harga: 15000, Stok: 8}}
	total := 0
	fmt.Println()
	for _, p := range keranjang {
		fmt.Printf("- %s (%s)\\n", p.Nama, rupiah(p.Harga))
		total += p.Harga
	}
	fmt.Println("Total keranjang:", rupiah(total))
}`,
      },
    ],
  },
  {
    id: "seed_p_23",
    slug: "komponen-navbar-responsif-hamburger",
    owner: "seed_u_putri",
    title: "Komponen Navbar Responsif + Menu Hamburger",
    language: "website",
    views: 254,
    likes: 15,
    likeShift: 11,
    createdDaysAgo: 21,
    createdHour: 2,
    updatedDaysAgo: 10,
    updatedHour: 5,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Navbar Responsif</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <nav class="navbar">
    <a class="logo" href="#">TokoKu</a>
    <button class="hamburger" id="btnMenu" aria-label="Buka menu" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
    <ul class="menu" id="menu">
      <li><a href="#" class="aktif">Beranda</a></li>
      <li><a href="#">Produk</a></li>
      <li><a href="#">Promo</a></li>
      <li><a href="#">Tentang</a></li>
      <li><a href="#" class="btn-masuk">Masuk</a></li>
    </ul>
  </nav>

  <main class="isi">
    <h1>Navbar Responsif</h1>
    <p>Perkecil lebar jendela (atau buka di HP) — menu berubah jadi tombol
       hamburger. Klik link untuk melihat status aktifnya berpindah.</p>
    <p>Kode ini tinggal salin ke project-mu: satu file HTML, satu CSS,
       dan sedikit JavaScript untuk tombolnya.</p>
  </main>

  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; background: #f6f7fb; color: #1f2430; }

.navbar {
  position: sticky; top: 0; z-index: 10;
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 20px; background: #ffffff; border-bottom: 1px solid #e3e6ee;
}
.logo { font-size: 20px; font-weight: 800; color: #2563eb; text-decoration: none; }

.menu { display: flex; align-items: center; gap: 6px; list-style: none; margin: 0; padding: 0; }
.menu a {
  display: block; padding: 8px 12px; border-radius: 8px;
  color: #3c4356; text-decoration: none; font-weight: 600; font-size: 15px;
}
.menu a:hover { background: #eef2ff; color: #2563eb; }
.menu a.aktif { background: #2563eb; color: #ffffff; }
.menu a.btn-masuk { border: 2px solid #2563eb; color: #2563eb; }
.menu a.btn-masuk:hover { background: #2563eb; color: #ffffff; }

.hamburger {
  display: none; flex-direction: column; gap: 5px;
  background: none; border: 0; cursor: pointer; padding: 8px;
}
.hamburger span { width: 24px; height: 3px; border-radius: 2px; background: #1f2430; }

.isi { max-width: 720px; margin: 0 auto; padding: 32px 20px; line-height: 1.7; }

/* Di layar kecil: menu disembunyikan, hamburger muncul */
@media (max-width: 640px) {
  .hamburger { display: flex; }
  .menu {
    display: none; position: absolute; top: 100%; left: 0; right: 0;
    flex-direction: column; align-items: stretch; gap: 2px;
    background: #ffffff; padding: 10px; border-bottom: 1px solid #e3e6ee;
  }
  .menu.terbuka { display: flex; }
  .menu a { padding: 12px; }
}`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// Navbar responsif: tombol hamburger membuka/menutup menu di HP,
// klik link memindahkan status "aktif" dan menutup menu lagi.

var btnMenu = document.getElementById("btnMenu");
var menu = document.getElementById("menu");

btnMenu.addEventListener("click", function () {
  var terbuka = menu.classList.toggle("terbuka");
  btnMenu.setAttribute("aria-expanded", terbuka ? "true" : "false");
});

menu.addEventListener("click", function (e) {
  if (e.target.tagName !== "A") return;
  var semua = menu.querySelectorAll("a");
  for (var i = 0; i < semua.length; i++) semua[i].classList.remove("aktif");
  e.target.classList.add("aktif");
  menu.classList.remove("terbuka");
  btnMenu.setAttribute("aria-expanded", "false");
});`,
      },
    ],
  },
  {
    id: "seed_p_24",
    slug: "toko-mini-kartu-produk-keranjang",
    owner: "seed_u_rina",
    title: "Toko Mini: Kartu Produk + Keranjang Belanja",
    language: "website",
    views: 226,
    likes: 13,
    likeShift: 12,
    createdDaysAgo: 19,
    createdHour: 6,
    updatedDaysAgo: 9,
    updatedHour: 2,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Toko Mini</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="kepala">
    <h1>Toko Mini</h1>
    <div class="ringkas">
      Keranjang: <b id="jumlahItem">0 item</b> · Total: <b id="totalHarga">Rp0</b>
    </div>
  </header>

  <main class="tata">
    <section>
      <div class="grid" id="gridProduk"></div>
    </section>
    <aside class="panel">
      <h2>Isi Keranjang</h2>
      <ul id="isiKeranjang" class="isi-list"></ul>
      <p class="kosong" id="teksKosong">Masih kosong — klik "+ Keranjang" pada produk.</p>
      <hr>
      <p>Total bayar: <b id="totalBayar">Rp0</b></p>
      <button id="btnBersihkan" class="btn-bersih">Kosongkan</button>
    </aside>
  </main>

  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; background: #f6f7fb; color: #1f2430; }
.kepala {
  display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between;
  padding: 16px 20px; background: #ffffff; border-bottom: 1px solid #e3e6ee;
}
.kepala h1 { margin: 0; font-size: 22px; }
.tata { display: grid; grid-template-columns: 1fr 300px; gap: 16px; padding: 16px 20px; align-items: start; }
@media (max-width: 760px) { .tata { grid-template-columns: 1fr; } }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; }
.kartu { background: #ffffff; border: 1px solid #e3e6ee; border-radius: 12px; padding: 14px; }
.kartu .emoji { font-size: 34px; }
.kartu h3 { margin: 8px 0 4px; font-size: 16px; }
.kartu .harga { color: #2563eb; font-weight: 800; margin: 0 0 10px; }
.kartu button {
  width: 100%; padding: 9px; border: 0; border-radius: 8px; cursor: pointer;
  background: #2563eb; color: #ffffff; font-weight: 700;
}
.kartu button:hover { background: #1d4ed8; }
.panel { background: #ffffff; border: 1px solid #e3e6ee; border-radius: 12px; padding: 16px; }
.panel h2 { margin-top: 0; font-size: 18px; }
.isi-list { list-style: none; margin: 0; padding: 0; }
.isi-list li { display: flex; justify-content: space-between; gap: 8px; padding: 6px 0; border-bottom: 1px dashed #e3e6ee; font-size: 14px; }
.isi-list button { border: 0; background: #fee2e2; color: #b91c1c; border-radius: 6px; cursor: pointer; padding: 2px 8px; font-weight: 700; }
.kosong { color: #6b7280; font-size: 14px; }
.btn-bersih { width: 100%; padding: 9px; border-radius: 8px; border: 1px solid #d1d5db; background: #ffffff; cursor: pointer; font-weight: 700; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// Toko mini: daftar produk dirender dari data, keranjang bisa
// ditambah/dihapus per item, total dihitung otomatis.

var PRODUK = [
  { id: 1, nama: "Kopi Tubruk 200g", harga: 18000, emoji: "☕" },
  { id: 2, nama: "Teh Melati 100g", harga: 12000, emoji: "🍵" },
  { id: 3, nama: "Roti Bakar Cokelat", harga: 15000, emoji: "🍞" },
  { id: 4, nama: "Mie Instan Goreng", harga: 3500, emoji: "🍜" },
  { id: 5, nama: "Susu Segar 1L", harga: 21000, emoji: "🥛" },
  { id: 6, nama: "Telur Ayam 10 pcs", harga: 26000, emoji: "🥚" }
];

var keranjang = []; // isinya id produk, boleh berulang

function rupiah(n) {
  return "Rp" + String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ".");
}

function gambarProduk() {
  var grid = document.getElementById("gridProduk");
  grid.innerHTML = "";
  PRODUK.forEach(function (p) {
    var kartu = document.createElement("div");
    kartu.className = "kartu";
    kartu.innerHTML =
      '<div class="emoji">' + p.emoji + "</div>" +
      "<h3>" + p.nama + "</h3>" +
      '<p class="harga">' + rupiah(p.harga) + "</p>";
    var tombol = document.createElement("button");
    tombol.textContent = "+ Keranjang";
    tombol.addEventListener("click", function () {
      keranjang.push(p.id);
      gambarKeranjang();
    });
    kartu.appendChild(tombol);
    grid.appendChild(kartu);
  });
}

function gambarKeranjang() {
  var daftar = document.getElementById("isiKeranjang");
  daftar.innerHTML = "";
  var total = 0;
  keranjang.forEach(function (id, idx) {
    var p = PRODUK.find(function (x) { return x.id === id; });
    total += p.harga;
    var li = document.createElement("li");
    li.innerHTML = "<span>" + p.nama + "</span><span>" + rupiah(p.harga) + "</span>";
    var hapus = document.createElement("button");
    hapus.textContent = "✕";
    hapus.title = "Hapus item ini";
    hapus.addEventListener("click", function () {
      keranjang.splice(idx, 1);
      gambarKeranjang();
    });
    li.appendChild(hapus);
    daftar.appendChild(li);
  });
  document.getElementById("teksKosong").style.display = keranjang.length ? "none" : "block";
  document.getElementById("jumlahItem").textContent = keranjang.length + " item";
  document.getElementById("totalHarga").textContent = rupiah(total);
  document.getElementById("totalBayar").textContent = rupiah(total);
}

document.getElementById("btnBersihkan").addEventListener("click", function () {
  keranjang = [];
  gambarKeranjang();
});

gambarProduk();
gambarKeranjang();`,
      },
    ],
  },
  {
    id: "seed_p_25",
    slug: "javascript-validasi-form-email-password-hp",
    owner: "seed_u_andika",
    title: "JavaScript: Validasi Form (Email, Password, No. HP)",
    language: "javascript",
    views: 198,
    likes: 12,
    likeShift: 13,
    createdDaysAgo: 23,
    createdHour: 3,
    updatedDaysAgo: 12,
    updatedHour: 7,
    files: [
      {
        name: "main.js",
        language: "javascript",
        content: `// Fungsi validasi yang selalu dibutuhkan di form pendaftaran:
// email, kekuatan password, nomor HP Indonesia, dan username.
// Setiap fungsi mengembalikan { valid, pesan } supaya gampang
// ditampilkan sebagai error di bawah kolom isian.

function validasiEmail(email) {
  if (!email) return { valid: false, pesan: "Email wajib diisi" };
  var pola = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
  if (!pola.test(email)) return { valid: false, pesan: "Format email tidak valid" };
  return { valid: true, pesan: "OK" };
}

function validasiPassword(pw) {
  if (!pw || pw.length < 8) return { valid: false, pesan: "Password minimal 8 karakter" };
  if (!/[A-Z]/.test(pw)) return { valid: false, pesan: "Perlu minimal 1 huruf besar" };
  if (!/[a-z]/.test(pw)) return { valid: false, pesan: "Perlu minimal 1 huruf kecil" };
  if (!/[0-9]/.test(pw)) return { valid: false, pesan: "Perlu minimal 1 angka" };
  return { valid: true, pesan: "Password kuat" };
}

// Terima 08xx, 628xx, atau +628xx -> dinormalisasi jadi 628xx
function normalisasiHp(hp) {
  var bersih = String(hp).replace(/[\\s.-]/g, "");
  if (bersih.startsWith("+62")) bersih = bersih.slice(1);
  if (bersih.startsWith("0")) bersih = "62" + bersih.slice(1);
  return bersih;
}

function validasiHp(hp) {
  var n = normalisasiHp(hp);
  if (!/^628\\d{7,11}$/.test(n)) return { valid: false, pesan: "Nomor HP Indonesia tidak valid" };
  return { valid: true, pesan: "Nomor valid: " + n };
}

function validasiUsername(u) {
  if (!u || u.length < 4) return { valid: false, pesan: "Username minimal 4 karakter" };
  if (!/^[a-z0-9_]+$/.test(u)) return { valid: false, pesan: "Hanya huruf kecil, angka, dan underscore" };
  return { valid: true, pesan: "OK" };
}

// ---------- Contoh pemakaian (data pendaftaran) ----------
var pendaftar = [
  { nama: "Budi", email: "budi@mail.id", password: "Rahasia123", hp: "0812-3456-7890", username: "budi_s" },
  { nama: "Sari", email: "sari.bukan-email", password: "lemah", hp: "021555123", username: "Sari!" }
];

pendaftar.forEach(function (p) {
  console.log("== " + p.nama + " ==");
  console.log(" email   :", validasiEmail(p.email).pesan);
  console.log(" password:", validasiPassword(p.password).pesan);
  console.log(" hp      :", validasiHp(p.hp).pesan);
  console.log(" username:", validasiUsername(p.username).pesan);
});`,
      },
    ],
  },
  {
    id: "seed_p_26",
    slug: "javascript-mesin-kasir-diskon-kembalian",
    owner: "seed_u_eko",
    title: "JavaScript: Mesin Kasir (Diskon & Pecahan Kembalian)",
    language: "javascript",
    views: 176,
    likes: 10,
    likeShift: 14,
    createdDaysAgo: 18,
    createdHour: 7,
    updatedDaysAgo: 8,
    updatedHour: 3,
    files: [
      {
        name: "main.js",
        language: "javascript",
        content: `// Logika kasir toko: hitung subtotal, diskon bertingkat dari
// total belanja, pajak, lalu rincian kembalian dalam pecahan
// uang rupiah (bagian yang paling sering ditanyakan kasir!).

var PECAHAN = [100000, 75000, 50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100];

function rupiah(n) {
  return "Rp" + String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ".");
}

function diskonPersen(subtotal) {
  if (subtotal >= 500000) return 10;
  if (subtotal >= 250000) return 5;
  if (subtotal >= 100000) return 2;
  return 0;
}

function rincianKembalian(jumlah) {
  var hasil = [];
  var sisa = jumlah;
  PECAHAN.forEach(function (p) {
    var lembar = Math.floor(sisa / p);
    if (lembar > 0) {
      hasil.push(lembar + " x " + rupiah(p));
      sisa -= lembar * p;
    }
  });
  return hasil;
}

function prosesBelanja(items, uangBayar) {
  var subtotal = 0;
  console.log("--- Struk Belanja ---");
  items.forEach(function (it) {
    var jumlah = it.harga * it.qty;
    subtotal += jumlah;
    console.log(it.nama + " x" + it.qty + " = " + rupiah(jumlah));
  });
  var persen = diskonPersen(subtotal);
  var diskon = Math.round(subtotal * persen / 100);
  var total = subtotal - diskon;
  console.log("Subtotal : " + rupiah(subtotal));
  console.log("Diskon " + persen + "% : -" + rupiah(diskon));
  console.log("Total    : " + rupiah(total));
  console.log("Bayar    : " + rupiah(uangBayar));
  if (uangBayar < total) {
    console.log("Uang kurang " + rupiah(total - uangBayar) + "!");
    return;
  }
  var kembali = uangBayar - total;
  console.log("Kembalian: " + rupiah(kembali));
  console.log("Pecahan  : " + rincianKembalian(kembali).join(", "));
}

prosesBelanja(
  [
    { nama: "Beras 5kg", harga: 68000, qty: 2 },
    { nama: "Minyak goreng 2L", harga: 42000, qty: 1 },
    { nama: "Gula pasir 1kg", harga: 17000, qty: 3 },
    { nama: "Kopi tubruk", harga: 18000, qty: 2 }
  ],
  300000
);`,
      },
    ],
  },
  {
    id: "seed_p_27",
    slug: "typescript-todo-list-typed-status-prioritas",
    owner: "seed_u_salsa",
    title: "TypeScript: Daftar Tugas Typed (Status & Prioritas)",
    language: "typescript",
    views: 143,
    likes: 8,
    likeShift: 15,
    createdDaysAgo: 16,
    createdHour: 4,
    updatedDaysAgo: 7,
    updatedHour: 6,
    files: [
      {
        name: "main.ts",
        language: "typescript",
        content: `// Daftar tugas (to-do) dengan tipe yang ketat: status dan
// prioritas memakai union type, jadi nilai di luar daftar
// langsung ditolak TypeScript saat kompilasi.

type Status = "belum" | "proses" | "selesai";
type Prioritas = "rendah" | "sedang" | "tinggi";

interface Tugas {
  id: number;
  judul: string;
  status: Status;
  prioritas: Prioritas;
}

class DaftarTugas {
  private tugas: Tugas[] = [];
  private idBerikut = 1;

  tambah(judul: string, prioritas: Prioritas = "sedang"): Tugas {
    const t: Tugas = { id: this.idBerikut++, judul, status: "belum", prioritas };
    this.tugas.push(t);
    return t;
  }

  ubahStatus(id: number, status: Status): void {
    const t = this.tugas.find((x) => x.id === id);
    if (t) t.status = status;
  }

  perPrioritas(p: Prioritas): Tugas[] {
    return this.tugas.filter((t) => t.prioritas === p);
  }

  ringkasan(): Record<Status, number> {
    const r: Record<Status, number> = { belum: 0, proses: 0, selesai: 0 };
    this.tugas.forEach((t) => r[t.status]++);
    return r;
  }

  tampilkan(): void {
    const ikon: Record<Status, string> = { belum: "[ ]", proses: "[~]", selesai: "[x]" };
    this.tugas.forEach((t) => {
      console.log(ikon[t.status] + " (" + t.prioritas + ") " + t.judul);
    });
  }
}

const daftar = new DaftarTugas();
daftar.tambah("Belajar TypeScript dasar", "tinggi");
daftar.tambah("Buat halaman login", "tinggi");
daftar.tambah("Rapikan CSS beranda", "sedang");
daftar.tambah("Beli kopi untuk tim", "rendah");
daftar.tambah("Tulis dokumentasi API", "sedang");

daftar.ubahStatus(1, "selesai");
daftar.ubahStatus(2, "proses");

daftar.tampilkan();
console.log("");
console.log("Ringkasan:", JSON.stringify(daftar.ringkasan()));
console.log("Prioritas tinggi:", daftar.perPrioritas("tinggi").map((t) => t.judul).join(", "));`,
      },
    ],
  },
  {
    id: "seed_p_28",
    slug: "typescript-hitung-cicilan-kredit-anuitas",
    owner: "seed_u_dimas",
    title: "TypeScript: Hitung Cicilan Kredit (Anuitas)",
    language: "typescript",
    views: 121,
    likes: 7,
    likeShift: 16,
    createdDaysAgo: 13,
    createdHour: 5,
    updatedDaysAgo: 5,
    updatedHour: 8,
    files: [
      {
        name: "main.ts",
        language: "typescript",
        content: `// Simulasi cicilan kredit dengan metode anuitas (cicilan
// tetap tiap bulan, porsi bunga menurun). Berguna untuk
// menghitung KPR, kredit kendaraan, atau pinjaman online —
// cek dulu sebelum tanda tangan!

interface BarisCicilan {
  bulan: number;
  cicilan: number;
  bunga: number;
  pokok: number;
  sisa: number;
}

interface HasilSimulasi {
  cicilanPerBulan: number;
  totalBayar: number;
  totalBunga: number;
  jadwal: BarisCicilan[];
}

function rupiah(n: number): string {
  return "Rp" + Math.round(n).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ".");
}

function simulasiKredit(pinjaman: number, bungaTahunanPersen: number, tenorBulan: number): HasilSimulasi {
  const i = bungaTahunanPersen / 100 / 12; // bunga per bulan
  // Rumus anuitas: A = P * i / (1 - (1+i)^-n)
  const cicilan = i === 0 ? pinjaman / tenorBulan : (pinjaman * i) / (1 - Math.pow(1 + i, -tenorBulan));

  const jadwal: BarisCicilan[] = [];
  let sisa = pinjaman;
  let totalBayar = 0;
  for (let b = 1; b <= tenorBulan; b++) {
    const bunga = sisa * i;
    const pokok = cicilan - bunga;
    sisa = Math.max(0, sisa - pokok);
    totalBayar += cicilan;
    jadwal.push({ bulan: b, cicilan, bunga, pokok, sisa });
  }
  return { cicilanPerBulan: cicilan, totalBayar, totalBunga: totalBayar - pinjaman, jadwal };
}

const hasil = simulasiKredit(120000000, 6.5, 12);
console.log("Pinjaman : " + rupiah(120000000) + " (bunga 6.5%/tahun, 12 bulan)");
console.log("Cicilan  : " + rupiah(hasil.cicilanPerBulan) + " / bulan");
console.log("Total    : " + rupiah(hasil.totalBayar));
console.log("Bunga    : " + rupiah(hasil.totalBunga));
console.log("");
console.log("Bulan | Cicilan | Bunga | Sisa pinjaman");
[0, 1, 2, 10, 11].forEach((idx) => {
  const r = hasil.jadwal[idx];
  console.log(r.bulan + " | " + rupiah(r.cicilan) + " | " + rupiah(r.bunga) + " | " + rupiah(r.sisa));
});`,
      },
    ],
  },
  {
    id: "seed_p_29",
    slug: "python-generator-password-cek-kekuatan",
    owner: "seed_u_rizky",
    title: "Python: Generator Password + Cek Kekuatan",
    language: "python",
    views: 214,
    likes: 13,
    likeShift: 17,
    createdDaysAgo: 22,
    createdHour: 4,
    updatedDaysAgo: 11,
    updatedHour: 3,
    files: [
      {
        name: "main.py",
        language: "python",
        content: `# Dua alat keamanan kecil dalam satu file:
# 1) buat password acak yang dijamin berisi huruf besar,
#    huruf kecil, angka, dan simbol;
# 2) nilai kekuatan password yang sudah ada.

import random
import string

def buat_password(panjang=14):
    if panjang < 8:
        raise ValueError("Panjang minimal 8 karakter")
    wajib = [
        random.choice(string.ascii_uppercase),
        random.choice(string.ascii_lowercase),
        random.choice(string.digits),
        random.choice("!@#$%^&*"),
    ]
    semua = string.ascii_letters + string.digits + "!@#$%^&*"
    sisa = [random.choice(semua) for _ in range(panjang - len(wajib))]
    hasil = wajib + sisa
    random.shuffle(hasil)
    return "".join(hasil)

def cek_kekuatan(pw):
    skor = 0
    catatan = []
    if len(pw) >= 8:
        skor += 1
    else:
        catatan.append("kurang dari 8 karakter")
    if len(pw) >= 12:
        skor += 1
    if any(c.isupper() for c in pw) and any(c.islower() for c in pw):
        skor += 1
    else:
        catatan.append("campurkan huruf besar & kecil")
    if any(c.isdigit() for c in pw):
        skor += 1
    else:
        catatan.append("tambahkan angka")
    if any(not c.isalnum() for c in pw):
        skor += 1
    else:
        catatan.append("tambahkan simbol")
    label = ["Sangat lemah", "Lemah", "Sedang", "Kuat", "Sangat kuat", "Sempurna"][skor]
    return skor, label, catatan

print("Password baru untukmu:")
for _ in range(3):
    print(" -", buat_password())

print()
for contoh in ["kucing123", "Rahasia!2026", "abc"]:
    skor, label, catatan = cek_kekuatan(contoh)
    print(contoh, "-> skor", skor, "(" + label + ")")
    for c in catatan:
        print("   saran:", c)`,
      },
    ],
  },
  {
    id: "seed_p_30",
    slug: "python-bersihkan-data-nama-email-hp",
    owner: "seed_u_dewi",
    title: "Python: Bersihkan Data (Nama, Email & No. HP)",
    language: "python",
    views: 169,
    likes: 10,
    likeShift: 18,
    createdDaysAgo: 17,
    createdHour: 6,
    updatedDaysAgo: 8,
    updatedHour: 4,
    files: [
      {
        name: "main.py",
        language: "python",
        content: `# Data dari formulir hampir selalu berantakan: nama dengan
# huruf acak, email kelebihan spasi, nomor HP formatnya beda-
# beda. Script ini merapikan semuanya jadi satu format baku.

import re

def rapikan_nama(nama):
    # spasi berlebih dibuang, tiap kata jadi Kapital di awal
    return " ".join(nama.split()).title()

def rapikan_email(email):
    return email.strip().lower()

def email_valid(email):
    return re.match(r"^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", email) is not None

def rapikan_hp(hp):
    # buang semua selain angka dan +, lalu samakan ke format 62...
    angka = re.sub(r"[^0-9+]", "", hp)
    if angka.startswith("+62"):
        angka = angka[1:]
    elif angka.startswith("0"):
        angka = "62" + angka[1:]
    return angka

def hp_valid(hp):
    return re.match(r"^628\\d{7,11}$", hp) is not None

data_kotor = [
    {"nama": "  bUDI   santoso ", "email": " Budi.S@Mail.ID ", "hp": "0812-3456-7890"},
    {"nama": "sari WULANDARI", "email": "sari@mail", "hp": "+62 813 9876 5432"},
    {"nama": "andi", "email": "andi@mail.id", "hp": "021-555123"},
]

for d in data_kotor:
    nama = rapikan_nama(d["nama"])
    email = rapikan_email(d["email"])
    hp = rapikan_hp(d["hp"])
    print("Nama :", nama)
    print("Email:", email, "(valid)" if email_valid(email) else "(TIDAK VALID)")
    print("HP   :", hp, "(valid)" if hp_valid(hp) else "(TIDAK VALID)")
    print("-" * 36)`,
      },
    ],
  },
  {
    id: "seed_p_31",
    slug: "sql-laporan-penjualan-per-kategori",
    owner: "seed_u_putri",
    title: "Query SQL: Laporan Penjualan per Kategori (JOIN & GROUP BY)",
    language: "sql",
    views: 152,
    likes: 9,
    likeShift: 19,
    createdDaysAgo: 20,
    createdHour: 5,
    updatedDaysAgo: 9,
    updatedHour: 6,
    files: [
      {
        name: "query.sql",
        language: "sql",
        content: `-- Laporan penjualan lengkap: buat tabel produk & transaksi,
-- isi data contoh, lalu jawab pertanyaan bisnis dengan JOIN,
-- GROUP BY, dan HAVING. Semua query bisa langsung dijalankan.

CREATE TABLE produk (
  id INTEGER PRIMARY KEY,
  nama TEXT,
  kategori TEXT,
  harga INTEGER
);

CREATE TABLE transaksi (
  id INTEGER PRIMARY KEY,
  produk_id INTEGER,
  jumlah INTEGER,
  tanggal TEXT
);

INSERT INTO produk VALUES
  (1, 'Kopi Tubruk', 'Minuman', 18000),
  (2, 'Teh Melati', 'Minuman', 12000),
  (3, 'Roti Bakar', 'Makanan', 15000),
  (4, 'Mie Goreng', 'Makanan', 14000),
  (5, 'Jus Alpukat', 'Minuman', 16000),
  (6, 'Nasi Ayam', 'Makanan', 20000);

INSERT INTO transaksi (produk_id, jumlah, tanggal) VALUES
  (1, 12, '2026-11-28'), (3, 8, '2026-11-28'),
  (2, 15, '2026-11-29'), (6, 10, '2026-11-29'),
  (1, 9, '2026-11-30'), (4, 14, '2026-11-30'),
  (5, 6, '2026-12-01'), (6, 12, '2026-12-01'),
  (3, 5, '2026-12-01'), (2, 7, '2026-12-02');

-- 1) Omzet per kategori (kategori terlaris paling atas)
SELECT p.kategori,
       SUM(t.jumlah) AS total_terjual,
       SUM(t.jumlah * p.harga) AS omzet
FROM transaksi t
JOIN produk p ON p.id = t.produk_id
GROUP BY p.kategori
ORDER BY omzet DESC;

-- 2) Produk dengan omzet di atas 150 ribu saja (HAVING)
SELECT p.nama,
       SUM(t.jumlah * p.harga) AS omzet
FROM transaksi t
JOIN produk p ON p.id = t.produk_id
GROUP BY p.nama
HAVING omzet > 150000
ORDER BY omzet DESC;

-- 3) Omzet harian untuk grafik penjualan
SELECT tanggal,
       SUM(jumlah * (SELECT harga FROM produk WHERE id = produk_id)) AS omzet_harian
FROM transaksi
GROUP BY tanggal
ORDER BY tanggal;`,
      },
    ],
  },
  {
    id: "seed_p_32",
    slug: "sql-analisis-nilai-rata-rata-persentase-lulus",
    owner: "seed_u_fajar",
    title: "Query SQL: Siswa di Atas Rata-rata & Persentase Lulus",
    language: "sql",
    views: 118,
    likes: 7,
    likeShift: 20,
    createdDaysAgo: 14,
    createdHour: 3,
    updatedDaysAgo: 6,
    updatedHour: 2,
    files: [
      {
        name: "query.sql",
        language: "sql",
        content: `-- Analisis tabel siswa (sudah tersedia di playground ini):
-- siapa yang nilainya di atas rata-rata, berapa persen yang
-- lulus per kelas, dan 3 nilai tertinggi keseluruhan.

-- 1) Siswa dengan nilai DI ATAS rata-rata semua siswa
SELECT nama, kelas, nilai
FROM siswa
WHERE nilai > (SELECT AVG(nilai) FROM siswa)
ORDER BY nilai DESC;

-- 2) Persentase lulus (nilai >= 75) per kelas
SELECT kelas,
       COUNT(*) AS jumlah_siswa,
       SUM(CASE WHEN nilai >= 75 THEN 1 ELSE 0 END) AS jumlah_lulus,
       ROUND(100.0 * SUM(CASE WHEN nilai >= 75 THEN 1 ELSE 0 END) / COUNT(*), 1) AS persen_lulus
FROM siswa
GROUP BY kelas
ORDER BY persen_lulus DESC;

-- 3) Tiga nilai tertinggi (juara umum)
SELECT nama, kelas, nilai
FROM siswa
ORDER BY nilai DESC
LIMIT 3;`,
      },
    ],
  },
  {
    id: "seed_p_33",
    slug: "json-jadwal-kereta-harga-tiket",
    owner: "seed_u_bagus",
    title: "Contoh Data JSON: Jadwal Kereta & Harga Tiket",
    language: "json",
    views: 105,
    likes: 6,
    likeShift: 21,
    createdDaysAgo: 15,
    createdHour: 7,
    updatedDaysAgo: 7,
    updatedHour: 5,
    files: [
      {
        name: "data.json",
        language: "json",
        content: `{
  "stasiunAsal": {
    "kode": "SGU",
    "nama": "Surabaya Gubeng",
    "kota": "Surabaya"
  },
  "stasiunTujuan": {
    "kode": "YK",
    "nama": "Yogyakarta",
    "kota": "Yogyakarta"
  },
  "tanggal": "2026-12-10",
  "jadwal": [
    {
      "kereta": "Sancaka",
      "nomor": "KA 105",
      "berangkat": "07:15",
      "tiba": "11:02",
      "durasiMenit": 227,
      "kelas": [
        { "nama": "Ekonomi", "harga": 90000, "kursiTersedia": 42 },
        { "nama": "Eksekutif", "harga": 190000, "kursiTersedia": 8 }
      ]
    },
    {
      "kereta": "Mutiara Selatan",
      "nomor": "KA 131",
      "berangkat": "18:40",
      "tiba": "22:31",
      "durasiMenit": 231,
      "kelas": [
        { "nama": "Ekonomi", "harga": 95000, "kursiTersedia": 0 },
        { "nama": "Eksekutif", "harga": 200000, "kursiTersedia": 15 }
      ]
    },
    {
      "kereta": "Logawa",
      "nomor": "KA 247",
      "berangkat": "05:52",
      "tiba": "10:20",
      "durasiMenit": 268,
      "kelas": [
        { "nama": "Ekonomi", "harga": 74000, "kursiTersedia": 67 }
      ]
    }
  ],
  "catatan": "Harga dalam Rupiah, dapat berubah sewaktu-waktu. Kursi 0 berarti habis."
}`,
      },
    ],
  },
  {
    id: "seed_p_34",
    slug: "json-feed-media-sosial-post-komentar",
    owner: "seed_u_nabila",
    title: "Contoh JSON: Feed Media Sosial (Post, Komentar, Like)",
    language: "json",
    views: 89,
    likes: 5,
    likeShift: 22,
    createdDaysAgo: 11,
    createdHour: 4,
    updatedDaysAgo: 4,
    updatedHour: 7,
    files: [
      {
        name: "data.json",
        language: "json",
        content: `{
  "penggunaLogin": {
    "id": "u_001",
    "nama": "Yuga Adi",
    "username": "yugaadi",
    "pengikut": 128,
    "mengikuti": 96
  },
  "feed": [
    {
      "id": "post_101",
      "penulis": { "id": "u_002", "nama": "Salsa Nadia", "username": "salsanadia" },
      "teks": "Akhirnya slider buatanku jalan juga di HP. CSS itu seru kalau sudah paham flexbox!",
      "gambar": null,
      "dibuatPada": "2026-12-02T19:24:00+07:00",
      "disukaiOlehSaya": true,
      "jumlahLike": 24,
      "komentar": [
        { "id": "k_1", "penulis": "Budi Santoso", "teks": "Keren! Pakai library atau tulis sendiri?", "dibuatPada": "2026-12-02T19:40:00+07:00" },
        { "id": "k_2", "penulis": "Salsa Nadia", "teks": "Tulis sendiri, cuma 60 baris.", "dibuatPada": "2026-12-02T19:45:00+07:00" }
      ]
    },
    {
      "id": "post_102",
      "penulis": { "id": "u_003", "nama": "Fajar Nugroho", "username": "fajarn" },
      "teks": "Hari ke-3 belajar SQL: JOIN ternyata tidak seseram yang kubayangkan.",
      "gambar": "https://contoh.id/foto/belajar-sql.jpg",
      "dibuatPada": "2026-12-02T08:05:00+07:00",
      "disukaiOlehSaya": false,
      "jumlahLike": 11,
      "komentar": []
    }
  ],
  "halaman": { "saatIni": 1, "perHalaman": 10, "totalPost": 57, "adaBerikutnya": true }
}`,
      },
    ],
  },
  {
    id: "seed_p_35",
    slug: "php-sistem-antrian-nomor-tiket",
    owner: "seed_u_eko",
    title: "PHP: Sistem Antrian Sederhana (Nomor Tiket & Panggilan)",
    language: "php",
    views: 131,
    likes: 8,
    likeShift: 23,
    createdDaysAgo: 16,
    createdHour: 2,
    updatedDaysAgo: 7,
    updatedHour: 4,
    files: [
      {
        name: "index.php",
        language: "php",
        content: `<?php
// Sistem antrian seperti di bank/puskesmas: pengunjung ambil
// nomor, petugas memanggil satu per satu, dan layar selalu
// menunjukkan nomor yang sedang dilayani + sisa antrian.

class Antrian {
    private array $antri = [];
    private int $nomorBerikut = 1;
    private ?string $sedangDilayani = null;

    public function ambilNomor(string $layanan): string {
        $kode = strtoupper(substr($layanan, 0, 1));
        $nomor = $kode . str_pad($this->nomorBerikut, 3, "0", STR_PAD_LEFT);
        $this->nomorBerikut++;
        $this->antri[] = $nomor;
        echo "Tiket diambil: " . $nomor . " (layanan " . $layanan . ")" . PHP_EOL;
        return $nomor;
    }

    public function panggilBerikutnya(): ?string {
        if (empty($this->antri)) {
            echo "Antrian kosong, tidak ada yang dipanggil." . PHP_EOL;
            $this->sedangDilayani = null;
            return null;
        }
        $this->sedangDilayani = array_shift($this->antri);
        echo "Memanggil nomor " . $this->sedangDilayani . ", silakan ke loket!" . PHP_EOL;
        return $this->sedangDilayani;
    }

    public function status(): void {
        echo "Sedang dilayani : " . ($this->sedangDilayani ?? "-") . PHP_EOL;
        echo "Menunggu        : " . (empty($this->antri) ? "-" : implode(", ", $this->antri)) . PHP_EOL;
        echo "Sisa antrian    : " . count($this->antri) . " orang" . PHP_EOL;
    }
}

$antrian = new Antrian();
$antrian->ambilNomor("Teller");
$antrian->ambilNomor("Teller");
$antrian->ambilNomor("Customer Service");
$antrian->ambilNomor("Teller");
echo PHP_EOL;
$antrian->panggilBerikutnya();
$antrian->status();
echo PHP_EOL;
$antrian->panggilBerikutnya();
$antrian->ambilNomor("Teller");
$antrian->status();`,
      },
    ],
  },
  {
    id: "seed_p_36",
    slug: "php-hitung-gaji-karyawan-slip",
    owner: "seed_u_rina",
    title: "PHP: Hitung Gaji Karyawan (Tunjangan, Lembur, Potongan)",
    language: "php",
    views: 108,
    likes: 6,
    likeShift: 24,
    createdDaysAgo: 12,
    createdHour: 8,
    updatedDaysAgo: 5,
    updatedHour: 3,
    files: [
      {
        name: "index.php",
        language: "php",
        content: `<?php
// Slip gaji sederhana: gaji pokok + tunjangan jabatan +
// uang makan + lembur, dikurangi BPJS dan pajak sederhana.
// Pola perhitungannya sama seperti aplikasi HR beneran.

function rupiah(int $n): string {
    return "Rp" . number_format($n, 0, ",", ".");
}

function hitungGaji(array $k): array {
    $tunjanganJabatan = (int) round($k["gajiPokok"] * 0.20);
    $uangMakan = $k["hariKerja"] * 25000;
    $lembur = $k["jamLembur"] * 50000;
    $kotor = $k["gajiPokok"] + $tunjanganJabatan + $uangMakan + $lembur;

    $bpjs = (int) round($kotor * 0.03);          // 3% BPJS
    $pajak = $kotor > 5000000 ? (int) round($kotor * 0.05) : 0; // 5% bila di atas 5 jt

    return [
        "tunjanganJabatan" => $tunjanganJabatan,
        "uangMakan" => $uangMakan,
        "lembur" => $lembur,
        "kotor" => $kotor,
        "bpjs" => $bpjs,
        "pajak" => $pajak,
        "bersih" => $kotor - $bpjs - $pajak,
    ];
}

function cetakSlip(string $nama, array $k, array $h): void {
    echo "=== Slip Gaji: " . $nama . " ===" . PHP_EOL;
    echo "Gaji pokok       : " . rupiah($k["gajiPokok"]) . PHP_EOL;
    echo "Tunjangan jabatan: " . rupiah($h["tunjanganJabatan"]) . PHP_EOL;
    echo "Uang makan       : " . rupiah($h["uangMakan"]) . PHP_EOL;
    echo "Lembur           : " . rupiah($h["lembur"]) . PHP_EOL;
    echo "Gaji kotor       : " . rupiah($h["kotor"]) . PHP_EOL;
    echo "Potongan BPJS 3% : -" . rupiah($h["bpjs"]) . PHP_EOL;
    echo "Pajak            : -" . rupiah($h["pajak"]) . PHP_EOL;
    echo "DITERIMA BERSIH  : " . rupiah($h["bersih"]) . PHP_EOL . PHP_EOL;
}

$budi = ["gajiPokok" => 6000000, "hariKerja" => 22, "jamLembur" => 6];
$sari = ["gajiPokok" => 3800000, "hariKerja" => 20, "jamLembur" => 0];

cetakSlip("Budi Santoso", $budi, hitungGaji($budi));
cetakSlip("Sari Wulandari", $sari, hitungGaji($sari));`,
      },
    ],
  },
  {
    id: "seed_p_37",
    slug: "java-manajemen-kontak-arraylist",
    owner: "seed_u_dimas",
    title: "Java: Manajemen Kontak (Tambah, Cari, Urutkan)",
    language: "java",
    views: 116,
    likes: 7,
    likeShift: 25,
    createdDaysAgo: 17,
    createdHour: 5,
    updatedDaysAgo: 8,
    updatedHour: 6,
    files: [
      {
        name: "Main.java",
        language: "java",
        content: `// Aplikasi buku kontak mini: simpan kontak di ArrayList,
// cari berdasarkan potongan nama, urutkan A-Z, dan hapus.
// Struktur yang sama dipakai di aplikasi kontak beneran.

import java.util.ArrayList;
import java.util.Comparator;

class Kontak {
    String nama;
    String telepon;
    String kota;

    Kontak(String nama, String telepon, String kota) {
        this.nama = nama;
        this.telepon = telepon;
        this.kota = kota;
    }

    public String toString() {
        return nama + " | " + telepon + " | " + kota;
    }
}

class BukuKontak {
    ArrayList<Kontak> daftar = new ArrayList<>();

    void tambah(Kontak k) {
        daftar.add(k);
    }

    ArrayList<Kontak> cari(String kataKunci) {
        ArrayList<Kontak> hasil = new ArrayList<>();
        for (Kontak k : daftar) {
            if (k.nama.toLowerCase().contains(kataKunci.toLowerCase())) {
                hasil.add(k);
            }
        }
        return hasil;
    }

    boolean hapus(String nama) {
        return daftar.removeIf(k -> k.nama.equalsIgnoreCase(nama));
    }

    void urutkan() {
        daftar.sort(Comparator.comparing(k -> k.nama.toLowerCase()));
    }

    void tampilkan() {
        for (Kontak k : daftar) System.out.println(k);
    }
}

public class Main {
    public static void main(String[] args) {
        BukuKontak buku = new BukuKontak();
        buku.tambah(new Kontak("Sari Wulandari", "0813-9876-5432", "Malang"));
        buku.tambah(new Kontak("Budi Santoso", "0812-3456-7890", "Surabaya"));
        buku.tambah(new Kontak("Andi Pratama", "0857-1112-2233", "Sidoarjo"));
        buku.tambah(new Kontak("Sari Dewi", "0821-4455-6677", "Jombang"));

        buku.urutkan();
        System.out.println("--- Semua kontak (A-Z) ---");
        buku.tampilkan();

        System.out.println("\\n--- Cari \\"sari\\" ---");
        for (Kontak k : buku.cari("sari")) System.out.println(k);

        System.out.println("\\nHapus Andi Pratama: " + (buku.hapus("Andi Pratama") ? "berhasil" : "gagal"));
        System.out.println("Sisa kontak: " + buku.daftar.size());
    }
}`,
      },
    ],
  },
  {
    id: "seed_p_38",
    slug: "java-simulasi-atm-saldo-pin",
    owner: "seed_u_putri",
    title: "Java: Simulasi ATM (Cek Saldo, Setor, Tarik, PIN)",
    language: "java",
    views: 134,
    likes: 8,
    likeShift: 26,
    createdDaysAgo: 19,
    createdHour: 3,
    updatedDaysAgo: 9,
    updatedHour: 7,
    files: [
      {
        name: "Main.java",
        language: "java",
        content: `// Simulasi mesin ATM: login dengan PIN (maksimal 3x salah
// kartu terblokir), cek saldo, setor, dan tarik dengan batas
// minimal saldo yang harus tersisa di rekening.

class Rekening {
    String pemilik;
    String pin;
    long saldo;
    boolean terblokir = false;
    int salahPin = 0;

    Rekening(String pemilik, String pin, long saldoAwal) {
        this.pemilik = pemilik;
        this.pin = pin;
        this.saldo = saldoAwal;
    }

    boolean login(String pinCoba) {
        if (terblokir) {
            System.out.println("Kartu terblokir. Hubungi bank.");
            return false;
        }
        if (pin.equals(pinCoba)) {
            salahPin = 0;
            System.out.println("Login berhasil. Halo, " + pemilik + "!");
            return true;
        }
        salahPin++;
        System.out.println("PIN salah (" + salahPin + "/3).");
        if (salahPin >= 3) {
            terblokir = true;
            System.out.println("Kartu terblokir karena 3x PIN salah!");
        }
        return false;
    }

    void setor(long jumlah) {
        saldo += jumlah;
        System.out.println("Setor " + jumlah + " berhasil. Saldo: " + saldo);
    }

    void tarik(long jumlah) {
        if (jumlah > saldo - 50000) {
            System.out.println("Tarik " + jumlah + " GAGAL: saldo minimal 50000 harus tersisa.");
            return;
        }
        saldo -= jumlah;
        System.out.println("Tarik " + jumlah + " berhasil. Saldo: " + saldo);
    }
}

public class Main {
    public static void main(String[] args) {
        Rekening r = new Rekening("Budi Santoso", "123456", 1500000);

        r.login("000000");           // salah 1x
        if (r.login("123456")) {     // benar
            System.out.println("Saldo awal: " + r.saldo);
            r.setor(500000);
            r.tarik(300000);
            r.tarik(1700000);        // gagal: sisa < 50000
            System.out.println("Saldo akhir: " + r.saldo);
        }

        Rekening r2 = new Rekening("Sari", "654321", 200000);
        r2.login("111111");
        r2.login("222222");
        r2.login("333333");          // 3x salah -> terblokir
    }
}`,
      },
    ],
  },
  {
    id: "seed_p_39",
    slug: "c-konversi-suhu-tabel-celsius-fahrenheit",
    owner: "seed_u_andika",
    title: "C: Konversi Suhu & Tabel Celsius–Fahrenheit",
    language: "c",
    views: 97,
    likes: 5,
    likeShift: 27,
    createdDaysAgo: 13,
    createdHour: 6,
    updatedDaysAgo: 5,
    updatedHour: 4,
    files: [
      {
        name: "main.c",
        language: "c",
        content: `// Konversi suhu antar tiga satuan (Celsius, Fahrenheit,
// Kelvin) dengan fungsi terpisah, plus mencetak tabel
// konversi — latihan fungsi dan perulangan dasar di C.

#include <stdio.h>

double cKeF(double c) { return c * 9.0 / 5.0 + 32.0; }
double cKeK(double c) { return c + 273.15; }
double fKeC(double f) { return (f - 32.0) * 5.0 / 9.0; }

int main() {
    double suhu = 37.0;
    printf("Suhu tubuh %.1f C = %.1f F = %.2f K\\n", suhu, cKeF(suhu), cKeK(suhu));
    printf("Air mendidih 100 C = %.1f F\\n", cKeF(100));
    printf("100 F dalam Celsius = %.1f C\\n\\n", fKeC(100));

    printf("Tabel konversi Celsius -> Fahrenheit\\n");
    printf("%-10s %-12s\\n", "Celsius", "Fahrenheit");
    printf("----------------------\\n");
    for (int c = 0; c <= 100; c += 10) {
        printf("%-10d %-12.1f\\n", c, cKeF(c));
    }
    return 0;
}`,
      },
    ],
  },
  {
    id: "seed_p_40",
    slug: "c-statistik-array-min-maks-median",
    owner: "seed_u_citra",
    title: "C: Statistik Array — Min, Maks, Rata-rata & Median",
    language: "c",
    views: 84,
    likes: 5,
    likeShift: 28,
    createdDaysAgo: 10,
    createdHour: 4,
    updatedDaysAgo: 3,
    updatedHour: 6,
    files: [
      {
        name: "main.c",
        language: "c",
        content: `// Statistik dasar dari array angka di C: nilai terkecil,
// terbesar, rata-rata, dan median. Median butuh data urut,
// jadi array disalin dulu lalu diurutkan (bubble sort)
// supaya data aslinya tidak berubah.

#include <stdio.h>

int nilaiMin(int a[], int n) {
    int m = a[0];
    for (int i = 1; i < n; i++) if (a[i] < m) m = a[i];
    return m;
}

int nilaiMaks(int a[], int n) {
    int m = a[0];
    for (int i = 1; i < n; i++) if (a[i] > m) m = a[i];
    return m;
}

double rataRata(int a[], int n) {
    long total = 0;
    for (int i = 0; i < n; i++) total += a[i];
    return (double) total / n;
}

void urutkan(int a[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            if (a[j] > a[j + 1]) {
                int tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;
            }
        }
    }
}

double median(int a[], int n) {
    int salinan[100];
    for (int i = 0; i < n; i++) salinan[i] = a[i];
    urutkan(salinan, n);
    if (n % 2 == 1) return salinan[n / 2];
    return (salinan[n / 2 - 1] + salinan[n / 2]) / 2.0;
}

int main() {
    int nilai[] = {78, 92, 65, 88, 74, 95, 81, 69, 88, 90};
    int n = 10;

    printf("Data        : ");
    for (int i = 0; i < n; i++) printf("%d ", nilai[i]);
    printf("\\nNilai min   : %d\\n", nilaiMin(nilai, n));
    printf("Nilai maks  : %d\\n", nilaiMaks(nilai, n));
    printf("Rata-rata   : %.2f\\n", rataRata(nilai, n));
    printf("Median      : %.1f\\n", median(nilai, n));
    return 0;
}`,
      },
    ],
  },
  {
    id: "seed_p_41",
    slug: "cpp-daftar-tugas-struct-vector",
    owner: "seed_u_rizky",
    title: "C++: Daftar Tugas dengan Struct & Vector",
    language: "cpp",
    views: 92,
    likes: 5,
    likeShift: 29,
    createdDaysAgo: 12,
    createdHour: 7,
    updatedDaysAgo: 4,
    updatedHour: 5,
    files: [
      {
        name: "main.cpp",
        language: "cpp",
        content: `// Pengelola daftar tugas (to-do) memakai struct + vector:
// tambah tugas, tandai selesai, tampilkan yang belum
// selesai, dan hitung persen kemajuan. Pola dasar CRUD.

#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Tugas {
    string judul;
    bool selesai;
};

vector<Tugas> daftar;

void tambah(string judul) {
    daftar.push_back({judul, false});
}

void tandaiSelesai(int nomor) {
    if (nomor >= 1 && nomor <= (int)daftar.size()) {
        daftar[nomor - 1].selesai = true;
    }
}

void tampilkan(bool hanyaBelum) {
    for (int i = 0; i < (int)daftar.size(); i++) {
        if (hanyaBelum && daftar[i].selesai) continue;
        cout << (i + 1) << ". [" << (daftar[i].selesai ? "x" : " ") << "] "
             << daftar[i].judul << endl;
    }
}

int main() {
    tambah("Belajar struct dan vector");
    tambah("Buat program kasir sederhana");
    tambah("Upload project ke playground");
    tambah("Rapikan catatan kuliah");

    tandaiSelesai(1);
    tandaiSelesai(3);

    cout << "--- Semua tugas ---" << endl;
    tampilkan(false);
    cout << "\\n--- Yang belum selesai ---" << endl;
    tampilkan(true);

    int selesai = 0;
    for (Tugas t : daftar) if (t.selesai) selesai++;
    cout << "\\nKemajuan: " << selesai << "/" << daftar.size()
         << " (" << (selesai * 100 / (int)daftar.size()) << "%)" << endl;
    return 0;
}`,
      },
    ],
  },
  {
    id: "seed_p_42",
    slug: "cpp-kalkulator-bmi-kategori",
    owner: "seed_u_dewi",
    title: "C++: Kalkulator BMI & Kategori Kesehatan",
    language: "cpp",
    views: 78,
    likes: 4,
    likeShift: 30,
    createdDaysAgo: 9,
    createdHour: 5,
    updatedDaysAgo: 2,
    updatedHour: 3,
    files: [
      {
        name: "main.cpp",
        language: "cpp",
        content: `// Menghitung BMI (Indeks Massa Tubuh) untuk sekelompok
// orang sekaligus: BMI = berat (kg) / tinggi (m) kuadrat,
// lalu dikelompokkan ke kategori standar dan diringkas.

#include <iostream>
#include <string>
#include <vector>
#include <iomanip>
using namespace std;

struct Orang {
    string nama;
    double beratKg;
    double tinggiCm;
};

double hitungBmi(const Orang& o) {
    double tinggiM = o.tinggiCm / 100.0;
    return o.beratKg / (tinggiM * tinggiM);
}

string kategori(double bmi) {
    if (bmi < 18.5) return "Kurus";
    if (bmi < 25.0) return "Normal";
    if (bmi < 30.0) return "Gemuk";
    return "Obesitas";
}

int main() {
    vector<Orang> orang = {
        {"Budi", 68, 170},
        {"Sari", 52, 158},
        {"Andi", 85, 172},
        {"Dewi", 45, 160},
        {"Rina", 74, 165},
    };

    cout << fixed << setprecision(1);
    cout << left << setw(8) << "Nama" << setw(8) << "BMI" << "Kategori" << endl;
    cout << "---------------------------" << endl;

    int normal = 0;
    for (const Orang& o : orang) {
        double bmi = hitungBmi(o);
        string kat = kategori(bmi);
        if (kat == "Normal") normal++;
        cout << left << setw(8) << o.nama << setw(8) << bmi << kat << endl;
    }

    cout << "\\nKategori normal: " << normal << " dari " << orang.size() << " orang" << endl;
    return 0;
}`,
      },
    ],
  },
  {
    id: "seed_p_43",
    slug: "go-manajemen-inventaris-struct-method",
    owner: "seed_u_bagus",
    title: "Go: Manajemen Inventaris dengan Struct & Method",
    language: "go",
    views: 102,
    likes: 6,
    likeShift: 31,
    createdDaysAgo: 14,
    createdHour: 4,
    updatedDaysAgo: 6,
    updatedHour: 7,
    files: [
      {
        name: "main.go",
        language: "go",
        content: `// Mengelola stok gudang kecil di Go: struct Barang dengan
// method tambah/kurangi stok, pencarian, peringatan stok
// menipis, dan total nilai persediaan.

package main

import "fmt"

type Barang struct {
	Nama  string
	Harga int
	Stok  int
}

// Method dengan pointer receiver: mengubah data barang aslinya.
func (b *Barang) TambahStok(jumlah int) {
	b.Stok += jumlah
	fmt.Printf("Stok %s bertambah %d -> %d\\n", b.Nama, jumlah, b.Stok)
}

func (b *Barang) KurangiStok(jumlah int) bool {
	if jumlah > b.Stok {
		fmt.Printf("Stok %s tidak cukup! (sisa %d, diminta %d)\\n", b.Nama, b.Stok, jumlah)
		return false
	}
	b.Stok -= jumlah
	fmt.Printf("Stok %s berkurang %d -> %d\\n", b.Nama, jumlah, b.Stok)
	return true
}

func rupiah(n int) string {
	s := fmt.Sprintf("%d", n)
	hasil := ""
	for i, c := range s {
		if i > 0 && (len(s)-i)%3 == 0 {
			hasil += "."
		}
		hasil += string(c)
	}
	return "Rp" + hasil
}

func main() {
	gudang := []*Barang{
		{Nama: "Kopi Tubruk", Harga: 18000, Stok: 24},
		{Nama: "Teh Melati", Harga: 12000, Stok: 4},
		{Nama: "Gula Pasir", Harga: 17000, Stok: 40},
		{Nama: "Mie Instan", Harga: 3500, Stok: 3},
	}

	gudang[0].KurangiStok(10)
	gudang[1].TambahStok(20)
	gudang[3].KurangiStok(50) // gagal: stok kurang

	fmt.Println("\\n--- Peringatan stok menipis (<= 5) ---")
	for _, b := range gudang {
		if b.Stok <= 5 {
			fmt.Printf("PERINGATAN: %s sisa %d\\n", b.Nama, b.Stok)
		}
	}

	total := 0
	for _, b := range gudang {
		total += b.Harga * b.Stok
	}
	fmt.Println("\\nTotal nilai persediaan:", rupiah(total))
}`,
      },
    ],
  },
  {
    id: "seed_p_44",
    slug: "go-analisis-teks-frekuensi-kata",
    owner: "seed_u_nabila",
    title: "Go: Analisis Teks — Frekuensi Kata & Statistik",
    language: "go",
    views: 86,
    likes: 5,
    likeShift: 32,
    createdDaysAgo: 10,
    createdHour: 6,
    updatedDaysAgo: 3,
    updatedHour: 5,
    files: [
      {
        name: "main.go",
        language: "go",
        content: `// Analisis teks sederhana di Go: hitung jumlah kata,
// kalimat, kata unik, dan kata yang paling sering muncul
// (frekuensi) memakai map + sort. Berguna untuk SEO,
// ringkasan dokumen, atau analisis komentar.

package main

import (
	"fmt"
	"sort"
	"strings"
)

type KataHitung struct {
	Kata   string
	Jumlah int
}

func bersihkan(kata string) string {
	kata = strings.ToLower(kata)
	return strings.Trim(kata, ".,!?;:\\"()")
}

func main() {
	teks := "Belajar Go itu menyenangkan. Go cepat, Go sederhana, " +
		"dan Go banyak dipakai untuk membuat server. Kalau kamu suka " +
		"membuat program yang cepat, belajar Go adalah pilihan tepat."

	kataKata := strings.Fields(teks)
	frekuensi := make(map[string]int)
	for _, k := range kataKata {
		frekuensi[bersihkan(k)]++
	}

	jumlahKalimat := strings.Count(teks, ".")
	fmt.Println("Jumlah kata   :", len(kataKata))
	fmt.Println("Jumlah kalimat:", jumlahKalimat)
	fmt.Println("Kata unik     :", len(frekuensi))

	// urutkan dari yang paling sering muncul
	var daftar []KataHitung
	for kata, jumlah := range frekuensi {
		daftar = append(daftar, KataHitung{kata, jumlah})
	}
	sort.Slice(daftar, func(i, j int) bool {
		if daftar[i].Jumlah == daftar[j].Jumlah {
			return daftar[i].Kata < daftar[j].Kata
		}
		return daftar[i].Jumlah > daftar[j].Jumlah
	})

	fmt.Println("\\n5 kata teratas:")
	for i := 0; i < 5 && i < len(daftar); i++ {
		fmt.Printf("%d. %s (%dx)\\n", i+1, daftar[i].Kata, daftar[i].Jumlah)
	}
}`,
      },
    ],
  },
  {
    id: "seed_p_45",
    slug: "game-ular-canvas-main-di-hp",
    owner: "seed_u_bagus",
    title: "Game Ular pakai Canvas — Akhirnya Bisa Main di HP",
    language: "website",
    views: 418,
    likes: 13,
    likeShift: 33,
    createdDaysAgo: 18,
    createdHour: 4,
    updatedDaysAgo: 6,
    updatedHour: 7,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Game Ular — Canvas</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Game Ular 🐍</h1>
  <p class="info">Skor: <b id="skor">0</b> &nbsp;|&nbsp; Rekor sesi ini: <b id="rekor">0</b></p>

  <div class="panggung">
    <canvas id="kanvas" width="400" height="400"></canvas>
    <div class="layar" id="layar">
      <h2 id="layarJudul">Siap main?</h2>
      <p id="layarPesan">Pakai tombol panah atau WASD di keyboard.
        Kalau main di HP, pakai tombol arah di bawah papan.</p>
      <button id="btnMulai">Mulai</button>
    </div>
  </div>

  <!-- tombol arah buat layar sentuh -->
  <div class="sentuh">
    <button data-arah="atas" aria-label="Atas">▲</button>
    <div class="sentuh-baris">
      <button data-arah="kiri" aria-label="Kiri">◀</button>
      <button data-arah="bawah" aria-label="Bawah">▼</button>
      <button data-arah="kanan" aria-label="Kanan">▶</button>
    </div>
  </div>

  <p class="catatan">Makan apel = +10 poin. Tiap 50 poin ularnya makin ngebut. Jangan nabrak ya.</p>

  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body {
  font-family: sans-serif;
  background: #0b1526;
  color: #e8eef7;
  text-align: center;
  margin: 0;
  padding: 20px 12px 40px;
}
h1 { font-size: 26px; margin: 4px 0 6px; }
.info { color: #9db0c8; margin: 0 0 14px; }
.info b { color: #4ade80; }
.panggung {
  position: relative;
  width: 400px;
  max-width: 92vw;
  margin: 0 auto;
}
canvas {
  background: #0f1f16;
  border: 2px solid #22c55e;
  border-radius: 10px;
  width: 100%;
  height: auto;
  display: block;
}
.layar {
  position: absolute;
  inset: 0;
  background: rgba(4, 12, 8, .82);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 10px;
  padding: 20px;
}
.layar h2 { margin: 0; font-size: 24px; }
.layar p { margin: 0 0 10px; color: #c6d4e6; max-width: 300px; }
.layar button {
  background: #22c55e;
  color: #06130a;
  border: none;
  border-radius: 10px;
  padding: 11px 26px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}
.layar button:hover { background: #4ade80; }
.sentuh {
  margin: 16px auto 0;
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.sentuh button {
  width: 58px;
  height: 48px;
  font-size: 18px;
  border-radius: 10px;
  border: 1px solid #2b4a35;
  background: #14261b;
  color: #4ade80;
  cursor: pointer;
}
.sentuh-baris { display: flex; gap: 6px; }
@media (max-width: 640px) {
  .sentuh { display: flex; }
}
.catatan { color: #7e93b0; font-size: 13px; margin-top: 16px; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// Game ular klasik pakai canvas. Ular makan apel, badannya
// makin panjang, dan tiap 50 poin kecepatannya naik.
// Rekor cuma disimpan di variabel (bukan localStorage) supaya
// tetap jalan di dalam iframe sandbox playground.

const kanvas = document.getElementById("kanvas");
const ctx = kanvas.getContext("2d");
const SEL = 20; // ukuran satu kotak dalam piksel
const KOLOM = kanvas.width / SEL;
const BARIS = kanvas.height / SEL;

let ular = [];
let arah = { x: 1, y: 0 };
let arahBerikut = { x: 1, y: 0 };
let makanan = { x: 14, y: 10 };
let skor = 0;
let rekor = 0;
let jeda = 160; // ms antar langkah, makin kecil makin cepat
let timer = null;

const elSkor = document.getElementById("skor");
const elRekor = document.getElementById("rekor");
const layar = document.getElementById("layar");

function makananBaru() {
  // cari kotak kosong yang tidak lagi ditempati badan ular
  let p;
  do {
    p = {
      x: Math.floor(Math.random() * KOLOM),
      y: Math.floor(Math.random() * BARIS),
    };
  } while (ular.some((u) => u.x === p.x && u.y === p.y));
  makanan = p;
}

function mulai() {
  ular = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  arah = { x: 1, y: 0 };
  arahBerikut = { x: 1, y: 0 };
  skor = 0;
  jeda = 160;
  elSkor.textContent = skor;
  makananBaru();
  gambar();
  layar.style.display = "none";
  clearInterval(timer);
  timer = setInterval(langkah, jeda);
}

function langkah() {
  arah = arahBerikut;
  const kepala = { x: ular[0].x + arah.x, y: ular[0].y + arah.y };

  // nabrak dinding atau badan sendiri = game over
  const nabrakBadan = ular.some((u) => u.x === kepala.x && u.y === kepala.y);
  if (kepala.x < 0 || kepala.y < 0 || kepala.x >= KOLOM || kepala.y >= BARIS || nabrakBadan) {
    gameOver();
    return;
  }

  ular.unshift(kepala);
  if (kepala.x === makanan.x && kepala.y === makanan.y) {
    skor += 10;
    elSkor.textContent = skor;
    makananBaru();
    if (skor % 50 === 0 && jeda > 70) {
      jeda -= 15;
      clearInterval(timer);
      timer = setInterval(langkah, jeda);
    }
  } else {
    ular.pop(); // ekor ikut maju kalau tidak makan
  }
  gambar();
}

function gambar() {
  ctx.fillStyle = "#0f1f16";
  ctx.fillRect(0, 0, kanvas.width, kanvas.height);

  // apel
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(makanan.x * SEL + SEL / 2, makanan.y * SEL + SEL / 2, SEL / 2 - 2, 0, Math.PI * 2);
  ctx.fill();

  // badan ular, kepala warnanya lebih terang
  ular.forEach((u, i) => {
    ctx.fillStyle = i === 0 ? "#4ade80" : "#22c55e";
    ctx.fillRect(u.x * SEL + 1, u.y * SEL + 1, SEL - 2, SEL - 2);
  });
}

function gameOver() {
  clearInterval(timer);
  timer = null;
  rekor = Math.max(rekor, skor);
  elRekor.textContent = rekor;
  document.getElementById("layarJudul").textContent = "Game Over!";
  document.getElementById("layarPesan").textContent =
    "Skor akhir kamu " + skor + ". Rekor sesi ini " + rekor + ". Berani coba lagi?";
  document.getElementById("btnMulai").textContent = "Main Lagi";
  layar.style.display = "flex";
}

function ubahArah(x, y) {
  // putar balik langsung tidak boleh, nanti nabrak leher sendiri
  if (arah.x === -x && arah.y === -y) return;
  arahBerikut = { x: x, y: y };
}

document.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "arrowup" || k === "w") { ubahArah(0, -1); e.preventDefault(); }
  else if (k === "arrowdown" || k === "s") { ubahArah(0, 1); e.preventDefault(); }
  else if (k === "arrowleft" || k === "a") { ubahArah(-1, 0); e.preventDefault(); }
  else if (k === "arrowright" || k === "d") { ubahArah(1, 0); e.preventDefault(); }
  else if (k === " " && !timer) { mulai(); e.preventDefault(); }
});

// tombol arah di layar (buat HP)
document.querySelectorAll(".sentuh button").forEach((b) => {
  b.addEventListener("click", () => {
    const a = b.getAttribute("data-arah");
    if (a === "atas") ubahArah(0, -1);
    else if (a === "bawah") ubahArah(0, 1);
    else if (a === "kiri") ubahArah(-1, 0);
    else if (a === "kanan") ubahArah(1, 0);
  });
});

document.getElementById("btnMulai").onclick = mulai;

// tampilan awal sebelum permainan dimulai
ular = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];
gambar();`,
      },
    ],
  },
  {
    id: "seed_p_46",
    slug: "breakout-pantul-bola-hancurkan-bata",
    owner: "seed_u_putri",
    title: "Breakout: Pantul Bola Hancurkan Bata",
    language: "website",
    views: 356,
    likes: 13,
    likeShift: 34,
    createdDaysAgo: 15,
    createdHour: 6,
    updatedDaysAgo: 5,
    updatedHour: 3,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Breakout — Pantul Bola</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Breakout 🧱</h1>
  <p class="info">
    Skor: <b id="skor">0</b> &nbsp;|&nbsp;
    Nyawa: <b id="nyawa">3</b> &nbsp;|&nbsp;
    Bata tersisa: <b id="sisa">0</b>
  </p>

  <div class="panggung">
    <canvas id="kanvas" width="480" height="420"></canvas>
    <div class="layar" id="layar">
      <h2 id="layarJudul">Hancurkan semua bata!</h2>
      <p id="layarPesan">Gerakkan paddle pakai mouse atau sentuhan.
        Klik papan / tekan Spasi untuk melempar bola.</p>
      <button id="btnMulai">Mulai</button>
    </div>
  </div>

  <p class="catatan">Bola memantul dari dinding, paddle, dan bata. Kalau bola jatuh, nyawa berkurang satu.</p>

  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body {
  font-family: sans-serif;
  background: #101828;
  color: #e8eef7;
  text-align: center;
  margin: 0;
  padding: 20px 12px 40px;
}
h1 { font-size: 26px; margin: 4px 0 6px; }
.info { color: #9db0c8; margin: 0 0 14px; }
.info b { color: #fbbf24; }
.panggung {
  position: relative;
  width: 480px;
  max-width: 94vw;
  margin: 0 auto;
}
canvas {
  background: #0a1120;
  border: 2px solid #334155;
  border-radius: 10px;
  width: 100%;
  height: auto;
  display: block;
  touch-action: none;
}
.layar {
  position: absolute;
  inset: 0;
  background: rgba(5, 10, 20, .82);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 10px;
  padding: 20px;
}
.layar h2 { margin: 0; font-size: 24px; }
.layar p { margin: 0 0 10px; color: #c6d4e6; max-width: 320px; }
.layar button {
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 11px 26px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}
.layar button:hover { background: #3b82f6; }
.catatan { color: #7e93b0; font-size: 13px; margin-top: 16px; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// Breakout: pantulkan bola pakai paddle, hancurkan semua bata.
// Fisikanya sederhana saja: kecepatan x/y dibalik tandanya
// setiap kali bola menabrak sesuatu.

const kanvas = document.getElementById("kanvas");
const ctx = kanvas.getContext("2d");
const W = kanvas.width;
const H = kanvas.height;

const paddle = { w: 84, h: 12, x: W / 2 - 42, y: H - 26, cepat: 7 };
const bola = { x: W / 2, y: H - 40, r: 8, vx: 0, vy: 0 };
const KECEPATAN = 3.4;

const BARIS = 5;
const KOLOM = 7;
const BATA_W = 58;
const BATA_H = 18;
const JARAK = 8;
const OFFSET_X = (W - (KOLOM * BATA_W + (KOLOM - 1) * JARAK)) / 2;
const OFFSET_Y = 46;
const WARNA_BARIS = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6"];

let bata = [];
let skor = 0;
let nyawa = 3;
let status = "belum"; // belum | nempel | main | selesai
let tombol = { kiri: false, kanan: false };
let raf = null;

const elSkor = document.getElementById("skor");
const elNyawa = document.getElementById("nyawa");
const elSisa = document.getElementById("sisa");
const layar = document.getElementById("layar");

function buatBata() {
  bata = [];
  for (let b = 0; b < BARIS; b++) {
    for (let k = 0; k < KOLOM; k++) {
      bata.push({
        x: OFFSET_X + k * (BATA_W + JARAK),
        y: OFFSET_Y + b * (BATA_H + JARAK),
        hidup: true,
        warna: WARNA_BARIS[b],
      });
    }
  }
}

function segarkanInfo() {
  elSkor.textContent = skor;
  elNyawa.textContent = nyawa;
  elSisa.textContent = bata.filter((b) => b.hidup).length;
}

function bolaNempel() {
  bola.x = paddle.x + paddle.w / 2;
  bola.y = paddle.y - bola.r - 1;
  bola.vx = 0;
  bola.vy = 0;
  status = "nempel";
}

function lemparBola() {
  if (status !== "nempel") return;
  // arah awal agak acak, tapi total kecepatan selalu sama
  bola.vx = (Math.random() * 2 - 1) * KECEPATAN * 0.6;
  bola.vy = -Math.sqrt(KECEPATAN * KECEPATAN - bola.vx * bola.vx);
  status = "main";
}

function mulai() {
  skor = 0;
  nyawa = 3;
  buatBata();
  bolaNempel();
  segarkanInfo();
  layar.style.display = "none";
  if (!raf) raf = requestAnimationFrame(putaran);
}

function selesai(judul, pesan, tombolLabel) {
  status = "selesai";
  document.getElementById("layarJudul").textContent = judul;
  document.getElementById("layarPesan").textContent = pesan;
  document.getElementById("btnMulai").textContent = tombolLabel;
  layar.style.display = "flex";
}

function putaran() {
  raf = requestAnimationFrame(putaran);

  // gerak paddle dari keyboard
  if (tombol.kiri) paddle.x -= paddle.cepat;
  if (tombol.kanan) paddle.x += paddle.cepat;
  paddle.x = Math.max(0, Math.min(W - paddle.w, paddle.x));

  if (status === "nempel") bolaNempelPosisi();
  if (status === "main") gerakBola();
  gambar();
}

function bolaNempelPosisi() {
  bola.x = paddle.x + paddle.w / 2;
  bola.y = paddle.y - bola.r - 1;
}

function gerakBola() {
  bola.x += bola.vx;
  bola.y += bola.vy;

  // dinding kiri/kanan/atas
  if (bola.x - bola.r < 0) { bola.x = bola.r; bola.vx *= -1; }
  if (bola.x + bola.r > W) { bola.x = W - bola.r; bola.vx *= -1; }
  if (bola.y - bola.r < 0) { bola.y = bola.r; bola.vy *= -1; }

  // jatuh ke bawah: nyawa berkurang
  if (bola.y - bola.r > H) {
    nyawa--;
    segarkanInfo();
    if (nyawa <= 0) {
      selesai("Game Over!", "Bola jatuh tiga kali. Skor akhir kamu " + skor + ".", "Main Lagi");
    } else {
      bolaNempel();
    }
    return;
  }

  // tabrakan paddle: sudut pantul tergantung titik kena
  if (
    bola.vy > 0 &&
    bola.y + bola.r >= paddle.y &&
    bola.y + bola.r <= paddle.y + paddle.h + 4 &&
    bola.x >= paddle.x &&
    bola.x <= paddle.x + paddle.w
  ) {
    const relatif = (bola.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2); // -1..1
    const cepat = Math.sqrt(bola.vx * bola.vx + bola.vy * bola.vy);
    const sudut = relatif * (Math.PI / 3); // maksimal 60 derajat
    bola.vx = Math.sin(sudut) * cepat;
    bola.vy = -Math.cos(sudut) * cepat;
    bola.y = paddle.y - bola.r - 1;
  }

  // tabrakan bata
  for (const b of bata) {
    if (!b.hidup) continue;
    if (
      bola.x + bola.r > b.x &&
      bola.x - bola.r < b.x + BATA_W &&
      bola.y + bola.r > b.y &&
      bola.y - bola.r < b.y + BATA_H
    ) {
      b.hidup = false;
      bola.vy *= -1;
      skor += 10;
      segarkanInfo();
      if (bata.every((x) => !x.hidup)) {
        selesai("Kamu Menang! 🎉", "Semua bata hancur. Skor sempurna: " + skor + " poin.", "Main Lagi");
      }
      break;
    }
  }
}

function gambar() {
  ctx.fillStyle = "#0a1120";
  ctx.fillRect(0, 0, W, H);

  for (const b of bata) {
    if (!b.hidup) continue;
    ctx.fillStyle = b.warna;
    ctx.fillRect(b.x, b.y, BATA_W, BATA_H);
  }

  ctx.fillStyle = "#e8eef7";
  ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);

  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(bola.x, bola.y, bola.r, 0, Math.PI * 2);
  ctx.fill();
}

// kontrol mouse & sentuh: paddle mengikuti posisi penunjuk
function gerakPenunjuk(clientX) {
  const kotak = kanvas.getBoundingClientRect();
  const x = ((clientX - kotak.left) / kotak.width) * W;
  paddle.x = Math.max(0, Math.min(W - paddle.w, x - paddle.w / 2));
}
kanvas.addEventListener("mousemove", (e) => gerakPenunjuk(e.clientX));
kanvas.addEventListener("touchmove", (e) => {
  gerakPenunjuk(e.touches[0].clientX);
  e.preventDefault();
}, { passive: false });
kanvas.addEventListener("click", lemparBola);

document.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") tombol.kiri = true;
  if (k === "arrowright" || k === "d") tombol.kanan = true;
  if (k === " ") { lemparBola(); e.preventDefault(); }
});
document.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") tombol.kiri = false;
  if (k === "arrowright" || k === "d") tombol.kanan = false;
});

document.getElementById("btnMulai").onclick = mulai;

// tampilan awal
buatBata();
bolaNempel();
status = "belum";
segarkanInfo();
gambar();`,
      },
    ],
  },
  {
    id: "seed_p_47",
    slug: "tetris-mini-buatan-sendiri-canvas",
    owner: "seed_u_fajar",
    title: "Tetris Mini Buatan Sendiri pakai Canvas",
    language: "website",
    views: 331,
    likes: 12,
    likeShift: 35,
    createdDaysAgo: 11,
    createdHour: 5,
    updatedDaysAgo: 2,
    updatedHour: 8,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Tetris Mini — Canvas</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Tetris Mini 🧩</h1>

  <div class="arena">
    <div class="panggung">
      <canvas id="kanvas" width="240" height="480"></canvas>
      <div class="layar" id="layar">
        <h2 id="layarJudul">Susun baloknya!</h2>
        <p id="layarPesan">Panah kiri/kanan untuk geser, panah atas untuk putar,
          panah bawah untuk turun cepat, Spasi untuk jatuhkan langsung.</p>
        <button id="btnMulai">Mulai</button>
      </div>
    </div>
    <aside class="samping">
      <div class="kotak">
        <h3>Berikutnya</h3>
        <canvas id="pratinjau" width="96" height="96"></canvas>
      </div>
      <div class="kotak angka">
        <p>Skor<br><b id="skor">0</b></p>
        <p>Baris<br><b id="baris">0</b></p>
        <p>Level<br><b id="level">1</b></p>
      </div>
    </aside>
  </div>

  <!-- tombol buat layar sentuh -->
  <div class="sentuh">
    <button id="tKiri" aria-label="Kiri">◀</button>
    <button id="tPutar" aria-label="Putar">⟳</button>
    <button id="tTurun" aria-label="Turun">▼</button>
    <button id="tJatuh" aria-label="Jatuhkan">⤓</button>
    <button id="tKanan" aria-label="Kanan">▶</button>
  </div>

  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body {
  font-family: sans-serif;
  background: #0d1526;
  color: #e8eef7;
  text-align: center;
  margin: 0;
  padding: 20px 12px 40px;
}
h1 { font-size: 26px; margin: 4px 0 14px; }
.arena {
  display: flex;
  gap: 14px;
  justify-content: center;
  align-items: flex-start;
}
.panggung { position: relative; }
canvas#kanvas {
  background: #0a0f1e;
  border: 2px solid #3b82f6;
  border-radius: 8px;
  display: block;
}
.layar {
  position: absolute;
  inset: 0;
  background: rgba(4, 10, 22, .85);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 8px;
  padding: 16px;
}
.layar h2 { margin: 0; font-size: 21px; }
.layar p { margin: 0 0 10px; color: #c6d4e6; font-size: 13px; }
.layar button {
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 10px 24px;
  font-size: 15px;
  font-weight: bold;
  cursor: pointer;
}
.layar button:hover { background: #60a5fa; }
.samping { display: flex; flex-direction: column; gap: 12px; }
.kotak {
  background: #131f38;
  border: 1px solid #26395e;
  border-radius: 10px;
  padding: 10px 14px;
  min-width: 110px;
}
.kotak h3 { margin: 0 0 6px; font-size: 13px; color: #9db0c8; }
.kotak.angka p { margin: 6px 0; color: #9db0c8; font-size: 13px; }
.kotak.angka b { color: #fbbf24; font-size: 19px; }
.sentuh {
  margin: 16px auto 0;
  display: none;
  gap: 8px;
  justify-content: center;
}
.sentuh button {
  width: 54px;
  height: 48px;
  font-size: 18px;
  border-radius: 10px;
  border: 1px solid #26395e;
  background: #131f38;
  color: #93c5fd;
  cursor: pointer;
}
@media (max-width: 640px) {
  .sentuh { display: flex; }
}`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// Tetris mini: 7 tetromino, putar, baris penuh terhapus,
// skor & level naik. Papan 10x20 disimpan sebagai array 2D,
// balok aktif digambar di atasnya setiap frame.

const KOL = 10;
const BAR = 20;
const SEL = 24;

const kanvas = document.getElementById("kanvas");
const ctx = kanvas.getContext("2d");
const ctxNext = document.getElementById("pratinjau").getContext("2d");

// bentuk tiap tetromino sebagai matriks; angka = indeks warna
const BENTUK = [
  [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], // I
  [[2, 2], [2, 2]], // O
  [[0, 3, 0], [3, 3, 3]], // T
  [[0, 4, 4], [4, 4, 0]], // S
  [[5, 5, 0], [0, 5, 5]], // Z
  [[6, 0, 0], [6, 6, 6]], // J
  [[0, 0, 7], [7, 7, 7]], // L
];
const WARNA = [null, "#22d3ee", "#facc15", "#c084fc", "#4ade80", "#f87171", "#60a5fa", "#fb923c"];
const POIN_BARIS = [0, 100, 300, 500, 800];

let papan = [];
let aktif = null;
let berikut = null;
let skor = 0;
let barisTotal = 0;
let level = 1;
let status = "belum"; // belum | main | selesai
let raf = null;
let hitungJatuh = 0;
let capWaktu = 0;

const elSkor = document.getElementById("skor");
const elBaris = document.getElementById("baris");
const elLevel = document.getElementById("level");
const layar = document.getElementById("layar");

function papanKosong() {
  return Array.from({ length: BAR }, () => Array(KOL).fill(0));
}

function balokAcak() {
  const i = Math.floor(Math.random() * BENTUK.length);
  const bentuk = BENTUK[i].map((baris) => [...baris]);
  return {
    bentuk: bentuk,
    x: Math.floor((KOL - bentuk[0].length) / 2),
    y: i === 0 ? -1 : 0, // balok I muncul sedikit lebih tinggi
  };
}

function tabrakan(bentuk, px, py) {
  for (let y = 0; y < bentuk.length; y++) {
    for (let x = 0; x < bentuk[y].length; x++) {
      if (!bentuk[y][x]) continue;
      const gx = px + x;
      const gy = py + y;
      if (gx < 0 || gx >= KOL || gy >= BAR) return true;
      if (gy >= 0 && papan[gy][gx]) return true;
    }
  }
  return false;
}

function kunciBalok() {
  for (let y = 0; y < aktif.bentuk.length; y++) {
    for (let x = 0; x < aktif.bentuk[y].length; x++) {
      if (!aktif.bentuk[y][x]) continue;
      const gy = aktif.y + y;
      if (gy < 0) return gameOver(); // balok menumpuk sampai atas
      papan[gy][aktif.x + x] = aktif.bentuk[y][x];
    }
  }
  hapusBarisPenuh();
  munculBerikutnya();
}

function hapusBarisPenuh() {
  let terhapus = 0;
  papan = papan.filter((baris) => {
    if (baris.every((sel) => sel !== 0)) {
      terhapus++;
      return false;
    }
    return true;
  });
  while (papan.length < BAR) papan.unshift(Array(KOL).fill(0));
  if (terhapus > 0) {
    skor += POIN_BARIS[terhapus] * level;
    barisTotal += terhapus;
    level = Math.floor(barisTotal / 10) + 1;
    segarkanInfo();
  }
}

function munculBerikutnya() {
  aktif = berikut || balokAcak();
  berikut = balokAcak();
  if (tabrakan(aktif.bentuk, aktif.x, aktif.y)) return gameOver();
  gambarPratinjau();
}

function intervalJatuh() {
  return Math.max(120, 800 - (level - 1) * 70);
}

function putaran(t) {
  raf = requestAnimationFrame(putaran);
  if (status !== "main") return;
  if (!capWaktu) capWaktu = t;
  hitungJatuh += t - capWaktu;
  capWaktu = t;
  if (hitungJatuh > intervalJatuh()) {
    turunSatu();
    hitungJatuh = 0;
  }
  gambar();
}

function turunSatu() {
  if (!tabrakan(aktif.bentuk, aktif.x, aktif.y + 1)) {
    aktif.y++;
  } else {
    kunciBalok();
  }
}

function geser(dx) {
  if (status !== "main") return;
  if (!tabrakan(aktif.bentuk, aktif.x + dx, aktif.y)) aktif.x += dx;
  gambar();
}

function putar() {
  if (status !== "main") return;
  const lama = aktif.bentuk;
  const diputar = lama[0].map((_, i) => lama.map((baris) => baris[i]).reverse());
  // coba beberapa geseran (wall kick sederhana) sebelum menyerah
  for (const geserX of [0, -1, 1, -2, 2]) {
    if (!tabrakan(diputar, aktif.x + geserX, aktif.y)) {
      aktif.bentuk = diputar;
      aktif.x += geserX;
      break;
    }
  }
  gambar();
}

function jatuhLangsung() {
  if (status !== "main") return;
  while (!tabrakan(aktif.bentuk, aktif.x, aktif.y + 1)) {
    aktif.y++;
    skor += 1; // bonus kecil per sel jatuh keras
  }
  segarkanInfo();
  kunciBalok();
  gambar();
}

function segarkanInfo() {
  elSkor.textContent = skor;
  elBaris.textContent = barisTotal;
  elLevel.textContent = level;
}

function gambarSel(c, gx, gy, warna, ukuran) {
  c.fillStyle = warna;
  c.fillRect(gx * ukuran + 1, gy * ukuran + 1, ukuran - 2, ukuran - 2);
}

function gambar() {
  ctx.fillStyle = "#0a0f1e";
  ctx.fillRect(0, 0, kanvas.width, kanvas.height);
  // garis bantu tipis
  ctx.strokeStyle = "rgba(255,255,255,.05)";
  for (let x = 1; x < KOL; x++) {
    ctx.beginPath();
    ctx.moveTo(x * SEL, 0);
    ctx.lineTo(x * SEL, kanvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < BAR; y++) {
    for (let x = 0; x < KOL; x++) {
      if (papan[y][x]) gambarSel(ctx, x, y, WARNA[papan[y][x]], SEL);
    }
  }
  if (aktif) {
    for (let y = 0; y < aktif.bentuk.length; y++) {
      for (let x = 0; x < aktif.bentuk[y].length; x++) {
        const v = aktif.bentuk[y][x];
        if (v && aktif.y + y >= 0) gambarSel(ctx, aktif.x + x, aktif.y + y, WARNA[v], SEL);
      }
    }
  }
}

function gambarPratinjau() {
  const u = 24;
  ctxNext.fillStyle = "#0a0f1e";
  ctxNext.fillRect(0, 0, 96, 96);
  if (!berikut) return;
  const b = berikut.bentuk;
  const lebar = b[0].length * u;
  const tinggi = b.length * u;
  const ox = (96 - lebar) / 2 / u;
  const oy = (96 - tinggi) / 2 / u;
  for (let y = 0; y < b.length; y++) {
    for (let x = 0; x < b[y].length; x++) {
      if (b[y][x]) gambarSel(ctxNext, ox + x, oy + y, WARNA[b[y][x]], u);
    }
  }
}

function mulai() {
  papan = papanKosong();
  skor = 0;
  barisTotal = 0;
  level = 1;
  berikut = null;
  hitungJatuh = 0;
  capWaktu = 0;
  segarkanInfo();
  munculBerikutnya();
  status = "main";
  layar.style.display = "none";
  gambar();
  if (!raf) raf = requestAnimationFrame(putaran);
}

function gameOver() {
  status = "selesai";
  document.getElementById("layarJudul").textContent = "Tumpukannya penuh!";
  document.getElementById("layarPesan").textContent =
    "Skor akhir " + skor + " dari " + barisTotal + " baris (level " + level + ").";
  document.getElementById("btnMulai").textContent = "Main Lagi";
  layar.style.display = "flex";
}

document.addEventListener("keydown", (e) => {
  if (status !== "main") return;
  if (e.key === "ArrowLeft") { geser(-1); e.preventDefault(); }
  else if (e.key === "ArrowRight") { geser(1); e.preventDefault(); }
  else if (e.key === "ArrowDown") { turunSatu(); hitungJatuh = 0; e.preventDefault(); }
  else if (e.key === "ArrowUp" || e.key.toLowerCase() === "x") { putar(); e.preventDefault(); }
  else if (e.key === " ") { jatuhLangsung(); e.preventDefault(); }
});

// tombol sentuh
document.getElementById("tKiri").onclick = () => geser(-1);
document.getElementById("tKanan").onclick = () => geser(1);
document.getElementById("tTurun").onclick = () => { if (status === "main") { turunSatu(); hitungJatuh = 0; } };
document.getElementById("tPutar").onclick = putar;
document.getElementById("tJatuh").onclick = jatuhLangsung;
document.getElementById("btnMulai").onclick = mulai;

// tampilan awal: papan kosong
papan = papanKosong();
gambar();`,
      },
    ],
  },
  {
    id: "seed_p_48",
    slug: "flappy-kotak-klik-spasi-terbang",
    owner: "seed_u_dimas",
    title: "Flappy Kotak — Klik atau Spasi buat Terbang",
    language: "website",
    views: 274,
    likes: 12,
    likeShift: 36,
    createdDaysAgo: 8,
    createdHour: 7,
    updatedDaysAgo: 1,
    updatedHour: 4,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Flappy Kotak</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Flappy Kotak 🟨</h1>
  <p class="info">Skor: <b id="skor">0</b> &nbsp;|&nbsp; Terbaik sesi ini: <b id="terbaik">0</b></p>

  <div class="panggung">
    <canvas id="kanvas" width="380" height="480"></canvas>
    <div class="layar" id="layar">
      <h2 id="layarJudul">Terbang sejauh mungkin!</h2>
      <p id="layarPesan">Klik, sentuh, atau tekan Spasi untuk mengepak.
        Lewati celah pipa untuk dapat poin.</p>
      <button id="btnMulai">Mulai</button>
    </div>
  </div>

  <p class="catatan">Satu kepakan = naik. Tidak mengepak = jatuh. Sesederhana itu, sesulit itu.</p>

  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body {
  font-family: sans-serif;
  background: #082f3a;
  color: #e8eef7;
  text-align: center;
  margin: 0;
  padding: 20px 12px 40px;
}
h1 { font-size: 26px; margin: 4px 0 6px; }
.info { color: #9fc6cf; margin: 0 0 14px; }
.info b { color: #facc15; }
.panggung {
  position: relative;
  width: 380px;
  max-width: 92vw;
  margin: 0 auto;
}
canvas {
  background: #7dd3e8;
  border: 2px solid #0e7490;
  border-radius: 10px;
  width: 100%;
  height: auto;
  display: block;
  touch-action: none;
}
.layar {
  position: absolute;
  inset: 0;
  background: rgba(4, 20, 26, .82);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 10px;
  padding: 20px;
}
.layar h2 { margin: 0; font-size: 23px; }
.layar p { margin: 0 0 10px; color: #c6d4e6; max-width: 290px; }
.layar button {
  background: #facc15;
  color: #1c1503;
  border: none;
  border-radius: 10px;
  padding: 11px 26px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}
.layar button:hover { background: #fde047; }
.catatan { color: #6d97a3; font-size: 13px; margin-top: 16px; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// Flappy versi kotak: satu tombol untuk mengepak, gravitasi
// menarik ke bawah terus, pipa datang dari kanan.
// Skor bertambah setiap berhasil melewati satu pipa.

const kanvas = document.getElementById("kanvas");
const ctx = kanvas.getContext("2d");
const W = kanvas.width;
const H = kanvas.height;
const LANTAI = 26; // tinggi tanah di bawah

const burung = { x: 72, y: H / 2, ukuran: 26, vy: 0 };
const GRAVITASI = 0.45;
const KEPAK = -7.6;
const PIPA_LEBAR = 64;
const CELAH = 132;
const PIPA_CEPAT = 2.2;
const JARAK_PIPA = 135; // dalam frame antar pipa

let pipa = [];
let frame = 0;
let skor = 0;
let terbaik = 0;
let status = "belum"; // belum | main | selesai
let raf = null;

const elSkor = document.getElementById("skor");
const elTerbaik = document.getElementById("terbaik");
const layar = document.getElementById("layar");

function pipaBaru() {
  const tepi = 40;
  const atas = tepi + Math.random() * (H - LANTAI - CELAH - tepi * 2);
  pipa.push({ x: W + 10, atas: atas, terlewati: false });
}

function mulai() {
  burung.y = H / 2;
  burung.vy = 0;
  pipa = [];
  frame = 0;
  skor = 0;
  elSkor.textContent = skor;
  status = "main";
  layar.style.display = "none";
  if (!raf) raf = requestAnimationFrame(putaran);
}

function kepak() {
  if (status === "main") burung.vy = KEPAK;
}

function gameOver() {
  status = "selesai";
  terbaik = Math.max(terbaik, skor);
  elTerbaik.textContent = terbaik;
  document.getElementById("layarJudul").textContent = "Nabrak! 💥";
  document.getElementById("layarPesan").textContent =
    "Kamu melewati " + skor + " pipa. Terbaik sesi ini " + terbaik + ".";
  document.getElementById("btnMulai").textContent = "Coba Lagi";
  layar.style.display = "flex";
}

function putaran() {
  raf = requestAnimationFrame(putaran);
  if (status === "main") perbarui();
  gambar();
}

function perbarui() {
  frame++;
  burung.vy += GRAVITASI;
  burung.y += burung.vy;

  if (frame % JARAK_PIPA === 1) pipaBaru();

  for (const p of pipa) {
    p.x -= PIPA_CEPAT;
    // poin saat pipa lewat posisi burung
    if (!p.terlewati && p.x + PIPA_LEBAR < burung.x) {
      p.terlewati = true;
      skor++;
      elSkor.textContent = skor;
    }
    // tabrakan: burung kena pipa atas atau bawah
    const kenaX = burung.x + burung.ukuran > p.x && burung.x < p.x + PIPA_LEBAR;
    const kenaY = burung.y < p.atas || burung.y + burung.ukuran > p.atas + CELAH;
    if (kenaX && kenaY) return gameOver();
  }
  pipa = pipa.filter((p) => p.x + PIPA_LEBAR > -10);

  // nabrak langit-langit / tanah
  if (burung.y < 0) { burung.y = 0; burung.vy = 0; }
  if (burung.y + burung.ukuran >= H - LANTAI) return gameOver();
}

function gambar() {
  // langit
  ctx.fillStyle = "#7dd3e8";
  ctx.fillRect(0, 0, W, H);

  // pipa
  for (const p of pipa) {
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(p.x, 0, PIPA_LEBAR, p.atas);
    ctx.fillRect(p.x, p.atas + CELAH, PIPA_LEBAR, H - LANTAI - (p.atas + CELAH));
    ctx.fillStyle = "#15803d";
    ctx.fillRect(p.x - 3, p.atas - 14, PIPA_LEBAR + 6, 14);
    ctx.fillRect(p.x - 3, p.atas + CELAH, PIPA_LEBAR + 6, 14);
  }

  // tanah
  ctx.fillStyle = "#a16207";
  ctx.fillRect(0, H - LANTAI, W, LANTAI);
  ctx.fillStyle = "#ca8a04";
  ctx.fillRect(0, H - LANTAI, W, 6);

  // burung kotak + mata + paruh
  ctx.fillStyle = "#facc15";
  ctx.fillRect(burung.x, burung.y, burung.ukuran, burung.ukuran);
  ctx.fillStyle = "#fff";
  ctx.fillRect(burung.x + 15, burung.y + 6, 8, 8);
  ctx.fillStyle = "#111";
  ctx.fillRect(burung.x + 18, burung.y + 9, 4, 4);
  ctx.fillStyle = "#f97316";
  ctx.fillRect(burung.x + burung.ukuran - 2, burung.y + 14, 8, 6);
}

// semua jenis masukan memicu kepak
kanvas.addEventListener("pointerdown", kepak);
document.addEventListener("keydown", (e) => {
  if (e.key === " " || e.key === "ArrowUp") {
    kepak();
    e.preventDefault();
  }
});
document.getElementById("btnMulai").onclick = mulai;

gambar();`,
      },
    ],
  },
  {
    id: "seed_p_49",
    slug: "game-memori-balik-kartu",
    owner: "seed_u_nabila",
    title: "Game Memori: Balik Kartu & Cari Pasangannya",
    language: "website",
    views: 196,
    likes: 11,
    likeShift: 37,
    createdDaysAgo: 5,
    createdHour: 3,
    updatedDaysAgo: 1,
    updatedHour: 9,
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Game Memori — Balik Kartu</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Game Memori 🃏</h1>
  <p class="info">
    Langkah: <b id="langkah">0</b> &nbsp;|&nbsp;
    Pasangan: <b id="pasangan">0</b>/8 &nbsp;|&nbsp;
    Waktu: <b id="waktu">0:00</b>
  </p>

  <div class="papan" id="papan"></div>

  <div class="selesai" id="selesai" style="display:none">
    <h2>Semua pasangan ketemu! 🎉</h2>
    <p id="ringkasan"></p>
    <button id="btnLagi">Main Lagi</button>
  </div>

  <p class="catatan">Klik dua kartu untuk membaliknya. Kalau gambarnya sama, kartunya tetap terbuka.</p>

  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body {
  font-family: sans-serif;
  background: #17112b;
  color: #ece7fa;
  text-align: center;
  margin: 0;
  padding: 20px 12px 40px;
}
h1 { font-size: 26px; margin: 4px 0 6px; }
.info { color: #b3a8d9; margin: 0 0 16px; }
.info b { color: #c084fc; }
.papan {
  display: grid;
  grid-template-columns: repeat(4, 76px);
  gap: 10px;
  justify-content: center;
  margin: 0 auto;
}
.kartu {
  width: 76px;
  height: 96px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  font-size: 36px;
  background: #4c1d95;
  color: #ece7fa;
  transition: transform .18s ease, background .18s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.kartu:hover { transform: translateY(-3px); }
.kartu .belakang { font-size: 26px; color: #c4b5fd; }
.kartu.terbuka { background: #ede9fe; cursor: default; }
.kartu.cocok { background: #22c55e; cursor: default; }
.kartu.cocok:hover, .kartu.terbuka:hover { transform: none; }
.selesai {
  margin: 22px auto 0;
  max-width: 360px;
  background: #241a45;
  border: 1px solid #4c1d95;
  border-radius: 14px;
  padding: 18px;
}
.selesai h2 { margin: 0 0 6px; font-size: 20px; }
.selesai p { margin: 0 0 12px; color: #b3a8d9; }
.selesai button {
  background: #7c3aed;
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 10px 24px;
  font-size: 15px;
  font-weight: bold;
  cursor: pointer;
}
.selesai button:hover { background: #8b5cf6; }
.catatan { color: #8577b8; font-size: 13px; margin-top: 18px; }
@media (max-width: 420px) {
  .papan { grid-template-columns: repeat(4, 64px); }
  .kartu { width: 64px; height: 82px; font-size: 30px; }
}`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `// Game memori: 16 kartu, 8 pasang emoji. Balik dua kartu,
// kalau sama-sama cocok kartunya tetap terbuka.
// Ada penghitung langkah dan timer yang mulai jalan
// sejak kartu pertama dibalik.

const EMOJI = ["🍕", "🚗", "🐱", "🌻", "⚽", "🎸", "🚀", "🍩"];

const papan = document.getElementById("papan");
const elLangkah = document.getElementById("langkah");
const elPasangan = document.getElementById("pasangan");
const elWaktu = document.getElementById("waktu");
const kotakSelesai = document.getElementById("selesai");

let terbuka = []; // kartu yang sedang terbuka (maks 2)
let kunci = false; // true saat menunggu dua kartu ditutup lagi
let langkah = 0;
let pasangan = 0;
let detik = 0;
let timer = null;

function acak(arr) {
  // Fisher-Yates, sama seperti di pelajaran array
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

function formatWaktu(d) {
  const menit = Math.floor(d / 60);
  const sisa = d % 60;
  return menit + ":" + String(sisa).padStart(2, "0");
}

function mulaiTimer() {
  if (timer) return;
  timer = setInterval(() => {
    detik++;
    elWaktu.textContent = formatWaktu(detik);
  }, 1000);
}

function buatPapan() {
  papan.innerHTML = "";
  terbuka = [];
  kunci = false;
  langkah = 0;
  pasangan = 0;
  detik = 0;
  clearInterval(timer);
  timer = null;
  elLangkah.textContent = "0";
  elPasangan.textContent = "0";
  elWaktu.textContent = "0:00";
  kotakSelesai.style.display = "none";

  const isi = acak([...EMOJI, ...EMOJI]);
  for (const emoji of isi) {
    const kartu = document.createElement("button");
    kartu.className = "kartu";
    kartu.dataset.emoji = emoji;
    kartu.innerHTML = '<span class="belakang">?</span>';
    kartu.onclick = () => balik(kartu);
    papan.appendChild(kartu);
  }
}

function balik(kartu) {
  if (kunci) return;
  if (kartu.classList.contains("terbuka") || kartu.classList.contains("cocok")) return;

  mulaiTimer();
  kartu.classList.add("terbuka");
  kartu.textContent = kartu.dataset.emoji;
  terbuka.push(kartu);
  if (terbuka.length < 2) return;

  langkah++;
  elLangkah.textContent = langkah;
  const a = terbuka[0];
  const b = terbuka[1];

  if (a.dataset.emoji === b.dataset.emoji) {
    a.classList.add("cocok");
    b.classList.add("cocok");
    terbuka = [];
    pasangan++;
    elPasangan.textContent = pasangan;
    if (pasangan === EMOJI.length) menang();
  } else {
    // tidak cocok: beri waktu melihat, lalu tutup lagi
    kunci = true;
    setTimeout(() => {
      for (const k of [a, b]) {
        k.classList.remove("terbuka");
        k.innerHTML = '<span class="belakang">?</span>';
      }
      terbuka = [];
      kunci = false;
    }, 750);
  }
}

function menang() {
  clearInterval(timer);
  timer = null;
  document.getElementById("ringkasan").textContent =
    "Selesai dalam " + langkah + " langkah dan " + formatWaktu(detik) +
    ". Makin sedikit langkahnya, makin tajam ingatanmu!";
  kotakSelesai.style.display = "block";
}

document.getElementById("btnLagi").onclick = buatPapan;
buatPapan();`,
      },
    ],
  },
];

// ---------- Log eksekusi ----------
// [projectId, userId, hariKeBelakang, jamTambahan, status, durasiMs]
type ExecSpec = [string, string, number, number, "ok" | "error", number];

const EXEC_SPECS: ExecSpec[] = [
  ["seed_p_01", "seed_u_rizky", 13, 2, "ok", 84],
  ["seed_p_01", "seed_u_salsa", 12, 1, "ok", 92],
  ["seed_p_02", "seed_u_salsa", 12, 3, "ok", 77],
  ["seed_p_07", "seed_u_bagus", 11, 4, "ok", 210],
  ["seed_p_13", "seed_u_rizky", 11, 7, "ok", 1240],
  ["seed_p_03", "seed_u_dimas", 10, 2, "ok", 41],
  ["seed_p_09", "seed_u_fajar", 10, 6, "ok", 96],
  ["seed_p_09", "seed_u_fajar", 10, 6, "error", 38],
  ["seed_p_15", "seed_u_bagus", 9, 3, "ok", 1980],
  ["seed_p_05", "seed_u_andika", 9, 5, "ok", 132],
  ["seed_p_21", "seed_u_eko", 8, 2, "ok", 2210],
  ["seed_p_01", "seed_u_citra", 8, 8, "ok", 88],
  ["seed_p_11", "seed_u_eko", 7, 1, "ok", 22],
  ["seed_p_17", "seed_u_fajar", 7, 4, "ok", 1560],
  ["seed_p_04", "seed_u_citra", 6, 2, "ok", 47],
  ["seed_p_19", "seed_u_andika", 6, 5, "ok", 1730],
  ["seed_p_08", "seed_u_dewi", 5, 3, "ok", 188],
  ["seed_p_08", "seed_u_dewi", 5, 4, "error", 74],
  ["seed_p_14", "seed_u_salsa", 5, 7, "ok", 1180],
  ["seed_p_10", "seed_u_putri", 4, 2, "ok", 121],
  ["seed_p_16", "seed_u_citra", 4, 6, "ok", 1840],
  ["seed_p_06", "seed_u_nabila", 3, 1, "ok", 118],
  ["seed_p_22", "seed_u_rina", 3, 4, "ok", 1690],
  ["seed_p_02", "seed_u_putri", 3, 8, "ok", 81],
  ["seed_p_12", "seed_u_rina", 2, 2, "ok", 18],
  ["seed_p_18", "seed_u_dimas", 2, 3, "ok", 1490],
  ["seed_p_18", "seed_u_dimas", 2, 5, "error", 640],
  ["seed_p_20", "seed_u_nabila", 2, 6, "ok", 1620],
  ["seed_p_03", "seed_u_rina", 1, 1, "ok", 39],
  ["seed_p_13", "seed_u_salsa", 1, 3, "ok", 1310],
  ["seed_p_07", "seed_u_dewi", 1, 5, "ok", 226],
  ["seed_p_15", "seed_u_bagus", 1, 7, "ok", 2050],
  ["seed_p_05", "seed_u_andika", 0, 1, "ok", 126],
  ["seed_p_21", "seed_u_eko", 0, 2, "ok", 2340],
  ["seed_p_01", "seed_u_rizky", 0, 3, "ok", 79],
  ["seed_p_10", "seed_u_putri", 0, 4, "ok", 115],
  ["seed_p_04", "seed_u_dimas", 0, 5, "ok", 44],
  ["seed_p_19", "seed_u_andika", 0, 6, "ok", 1780],
  ["seed_p_09", "seed_u_fajar", 0, 7, "ok", 102],
  ["seed_p_22", "seed_u_rina", 0, 8, "ok", 1710],
  ["seed_p_11", "seed_u_eko", 0, 9, "ok", 25],
  ["seed_p_06", "seed_u_nabila", 0, 10, "ok", 121],
  ["seed_p_23", "seed_u_putri", 9, 2, "ok", 88],
  ["seed_p_29", "seed_u_rizky", 9, 4, "ok", 176],
  ["seed_p_35", "seed_u_eko", 8, 3, "ok", 1290],
  ["seed_p_37", "seed_u_dimas", 8, 6, "ok", 1910],
  ["seed_p_43", "seed_u_bagus", 7, 2, "ok", 2140],
  ["seed_p_25", "seed_u_andika", 6, 5, "ok", 43],
  ["seed_p_31", "seed_u_putri", 6, 7, "ok", 108],
  ["seed_p_24", "seed_u_rina", 5, 1, "ok", 95],
  ["seed_p_26", "seed_u_eko", 5, 4, "ok", 38],
  ["seed_p_38", "seed_u_putri", 4, 3, "ok", 2020],
  ["seed_p_30", "seed_u_dewi", 4, 6, "ok", 204],
  ["seed_p_41", "seed_u_rizky", 3, 2, "ok", 1680],
  ["seed_p_27", "seed_u_salsa", 3, 5, "ok", 137],
  ["seed_p_36", "seed_u_rina", 2, 4, "ok", 1150],
  ["seed_p_44", "seed_u_nabila", 2, 7, "ok", 1730],
  ["seed_p_39", "seed_u_andika", 1, 3, "ok", 1440],
  ["seed_p_32", "seed_u_fajar", 1, 6, "ok", 97],
  ["seed_p_28", "seed_u_dimas", 0, 2, "ok", 129],
  ["seed_p_40", "seed_u_citra", 0, 5, "ok", 1520],
  ["seed_p_42", "seed_u_dewi", 0, 8, "ok", 1660],
  ["seed_p_45", "seed_u_bagus", 6, 2, "ok", 88],
  ["seed_p_46", "seed_u_putri", 5, 4, "ok", 94],
  ["seed_p_45", "seed_u_rizky", 4, 5, "ok", 91],
  ["seed_p_47", "seed_u_fajar", 3, 3, "ok", 103],
  ["seed_p_46", "seed_u_dewi", 2, 6, "ok", 79],
  ["seed_p_47", "seed_u_andika", 2, 8, "ok", 97],
  ["seed_p_48", "seed_u_dimas", 1, 7, "ok", 83],
  ["seed_p_49", "seed_u_nabila", 1, 4, "ok", 76],
  ["seed_p_45", "seed_u_citra", 1, 9, "ok", 85],
  ["seed_p_48", "seed_u_eko", 0, 2, "error", 41],
  ["seed_p_49", "seed_u_rina", 0, 6, "ok", 81],
  ["seed_p_45", "seed_u_salsa", 0, 8, "ok", 90],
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
