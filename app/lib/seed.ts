import crypto from "crypto";
import type { Execution, Project, ProjectFile, User } from "./types";
import { DEFAULT_THEME } from "./types";

// ============================================================
// Seed ORGANIK v3 — dataset contoh yang terasa seperti komunitas
// sungguhan, tapi isinya kini kode SIAP PAKAI untuk developer:
// komponen UI (slider, modal, navbar), utilitas, dan pola data
// untuk SEMUA bahasa (2 contoh per bahasa, 22 project). Penulis
// beragam, tanggal menyebar, views/likes ekor panjang.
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

export const SEED_VERSION = 3;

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
