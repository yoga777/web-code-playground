import type { LanguageConfig, ProjectFile } from "./types";

// Katalog bahasa + file awal + template. Dipakai bersama oleh server & client.

export interface StarterFile {
  name: string;
  language: string;
  content: string;
}

export interface LanguageDef {
  id: string;
  name: string;
  icon: string;
  color: string;
  runnable: boolean;
  /** Jalur eksekusi: "browser" (default, di perangkat pengunjung) atau
   *  "server" (lewat POST /api/run -> API eksekusi publik Piston). */
  execution?: "browser" | "server";
  popular?: boolean;
  starter: StarterFile[];
}

export const LANGUAGES: LanguageDef[] = [
  {
    id: "website",
    name: "Website",
    icon: "</>",
    color: "#E34F26",
    runnable: true,
    popular: true,
    starter: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Halo Dunia</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Halo, Dunia! 👋</h1>
  <p>Klik tombol di bawah ini:</p>
  <button id="tombol">Klik saya</button>
  <p id="teks"></p>
  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body {
  font-family: sans-serif;
  text-align: center;
  padding: 40px;
  background: #f0f6ff;
}
h1 { color: #2563EB; }
button {
  background: #2563EB;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
}`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `let hitung = 0;
document.getElementById("tombol").onclick = function () {
  hitung++;
  document.getElementById("teks").textContent =
    "Tombol diklik " + hitung + " kali 🎉";
};`,
      },
    ],
  },
  {
    id: "javascript",
    name: "JavaScript",
    icon: "JS",
    color: "#B7950B",
    runnable: true,
    popular: true,
    starter: [
      {
        name: "main.js",
        language: "javascript",
        content: `// Selamat datang di JavaScript!
const nama = "Dunia";
console.log("Halo, " + nama + "!");

for (let i = 1; i <= 5; i++) {
  console.log("Angka " + i);
}

function tambah(a, b) { return a + b; }
console.log("3 + 4 =", tambah(3, 4));`,
      },
    ],
  },
  {
    id: "typescript",
    name: "TypeScript",
    icon: "TS",
    color: "#2F74C0",
    runnable: true,
    starter: [
      {
        name: "main.ts",
        language: "typescript",
        content: `// TypeScript dijalankan sebagai JavaScript di browser
interface Siswa { nama: string; nilai: number; }

const daftar: Siswa[] = [
  { nama: "Budi", nilai: 85 },
  { nama: "Sari", nilai: 92 },
];

daftar.forEach((s: Siswa) => {
  console.log(s.nama + " mendapat nilai " + s.nilai);
});`,
      },
    ],
  },
  {
    id: "python",
    name: "Python",
    icon: "Py",
    color: "#3776AB",
    runnable: true,
    popular: true,
    starter: [
      {
        name: "main.py",
        language: "python",
        content: `# Selamat datang di Python!
nama = "Dunia"
print(f"Halo, {nama}!")

for i in range(1, 6):
    print("Angka", i)

def tambah(a, b):
    return a + b

print("3 + 4 =", tambah(3, 4))`,
      },
    ],
  },
  {
    id: "sql",
    name: "SQL",
    icon: "SQL",
    color: "#336791",
    runnable: true,
    starter: [
      {
        name: "query.sql",
        language: "sql",
        content: `-- Database contoh: tabel siswa dibuat otomatis
SELECT * FROM siswa ORDER BY nilai DESC;

-- Coba juga:
-- SELECT kelas, AVG(nilai) AS rata_rata FROM siswa GROUP BY kelas;`,
      },
    ],
  },
  {
    id: "json",
    name: "JSON",
    icon: "{}",
    color: "#555555",
    runnable: true,
    starter: [
      {
        name: "data.json",
        language: "json",
        content: `{
  "nama": "Web Code Playground",
  "gratis": true,
  "bahasa": ["HTML", "CSS", "JavaScript", "Python", "SQL"],
  "pengguna": {
    "level": "pemula",
    "aktif": true
  }
}`,
      },
    ],
  },
  {
    id: "c",
    name: "C",
    icon: "C",
    color: "#5C8DBC",
    runnable: true,
    execution: "server",
    popular: true,
    starter: [
      {
        name: "main.c",
        language: "c",
        content: `#include <stdio.h>

int main() {
    printf("Halo, Dunia!\\n");
    for (int i = 1; i <= 5; i++) {
        printf("Angka %d\\n", i);
    }
    return 0;
}`,
      },
    ],
  },
  {
    id: "cpp",
    name: "C++",
    icon: "C+",
    color: "#00599C",
    runnable: true,
    execution: "server",
    popular: true,
    starter: [
      {
        name: "main.cpp",
        language: "cpp",
        content: `#include <iostream>
using namespace std;

int main() {
    cout << "Halo, Dunia!" << endl;
    for (int i = 1; i <= 5; i++) {
        cout << "Angka " << i << endl;
    }
    return 0;
}`,
      },
    ],
  },
  {
    id: "php",
    name: "PHP",
    icon: "php",
    color: "#777BB4",
    runnable: true,
    execution: "server",
    starter: [
      {
        name: "index.php",
        language: "php",
        content: `<?php
$nama = "Dunia";
echo "Halo, $nama!\\n";

for ($i = 1; $i <= 5; $i++) {
    echo "Angka $i\\n";
}`,
      },
    ],
  },
  {
    id: "java",
    name: "Java",
    icon: "Java",
    color: "#B07219",
    runnable: true,
    execution: "server",
    starter: [
      {
        name: "Main.java",
        language: "java",
        content: `public class Main {
    public static void main(String[] args) {
        System.out.println("Halo, Dunia!");
        for (int i = 1; i <= 5; i++) {
            System.out.println("Angka " + i);
        }
    }
}`,
      },
    ],
  },
  {
    id: "go",
    name: "Go",
    icon: "Go",
    color: "#00ADD8",
    runnable: true,
    execution: "server",
    starter: [
      {
        name: "main.go",
        language: "go",
        content: `package main

import "fmt"

func main() {
    fmt.Println("Halo, Dunia!")
    for i := 1; i <= 5; i++ {
        fmt.Println("Angka", i)
    }
}`,
      },
    ],
  },
];

export function languageDef(id: string): LanguageDef | undefined {
  return LANGUAGES.find((l) => l.id === id);
}

export function starterFiles(langId: string): ProjectFile[] {
  const def = languageDef(langId);
  if (!def) return [{ name: "main.txt", language: "text", content: "" }];
  return def.starter.map((f) => ({ ...f }));
}

export function toLanguageConfigs(): LanguageConfig[] {
  return LANGUAGES.map((l) => ({
    id: l.id,
    name: l.name,
    icon: l.icon,
    color: l.color,
    enabled: true,
    runnable: l.runnable,
    execution: l.execution ?? "browser",
    popular: !!l.popular,
  }));
}

export interface TemplateDef {
  id: string;
  name: string;
  desc: string;
  language: string;
  files: StarterFile[];
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: "kalkulator",
    name: "Kalkulator Sederhana",
    desc: "Kalkulator web dengan tombol angka dan operasi dasar.",
    language: "website",
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>Kalkulator</title><link rel="stylesheet" href="style.css"></head>
<body>
  <div class="kalk">
    <input id="layar" readonly value="0">
    <div class="tombol">
      <button onclick="tekan('7')">7</button><button onclick="tekan('8')">8</button><button onclick="tekan('9')">9</button><button onclick="tekan('/')">÷</button>
      <button onclick="tekan('4')">4</button><button onclick="tekan('5')">5</button><button onclick="tekan('6')">6</button><button onclick="tekan('*')">×</button>
      <button onclick="tekan('1')">1</button><button onclick="tekan('2')">2</button><button onclick="tekan('3')">3</button><button onclick="tekan('-')">−</button>
      <button onclick="tekan('0')">0</button><button onclick="hapus()">C</button><button onclick="hasil()">=</button><button onclick="tekan('+')">+</button>
    </div>
  </div>
  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body { font-family: sans-serif; display: flex; justify-content: center; padding: 40px; background: #f0f6ff; }
.kalk { background: white; padding: 16px; border-radius: 12px; box-shadow: 0 4px 16px rgba(0,0,0,.1); width: 240px; }
#layar { width: 100%; font-size: 24px; text-align: right; padding: 8px; margin-bottom: 10px; box-sizing: border-box; }
.tombol { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
button { padding: 12px; font-size: 18px; border: none; border-radius: 8px; background: #e8eefc; cursor: pointer; }
button:hover { background: #2563EB; color: white; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `let ekspresi = "";
const layar = document.getElementById("layar");
function tekan(t) { ekspresi += t; layar.value = ekspresi; }
function hapus() { ekspresi = ""; layar.value = "0"; }
function hasil() {
  try { ekspresi = String(eval(ekspresi)); layar.value = ekspresi; }
  catch (e) { layar.value = "Error"; ekspresi = ""; }
}`,
      },
    ],
  },
  {
    id: "todo",
    name: "Daftar Tugas (To-Do)",
    desc: "Aplikasi daftar tugas: tambah, centang selesai, hapus.",
    language: "website",
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>To-Do</title><link rel="stylesheet" href="style.css"></head>
<body>
  <h1>📝 Daftar Tugasku</h1>
  <input id="input" placeholder="Tulis tugas baru...">
  <button id="tambah">Tambah</button>
  <ul id="daftar"></ul>
  <script src="script.js"></script>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body { font-family: sans-serif; max-width: 480px; margin: 40px auto; padding: 0 16px; }
h1 { color: #2563EB; }
input { padding: 10px; width: 70%; border: 1px solid #ccc; border-radius: 8px; }
button { padding: 10px 16px; background: #2563EB; color: #fff; border: none; border-radius: 8px; cursor: pointer; }
li { margin: 10px 0; cursor: pointer; }
li.selesai { text-decoration: line-through; color: #888; }`,
      },
      {
        name: "script.js",
        language: "javascript",
        content: `const daftar = document.getElementById("daftar");
document.getElementById("tambah").onclick = function () {
  const input = document.getElementById("input");
  if (!input.value.trim()) return;
  const li = document.createElement("li");
  li.textContent = input.value;
  li.onclick = () => li.classList.toggle("selesai");
  daftar.appendChild(li);
  input.value = "";
};`,
      },
    ],
  },
  {
    id: "landing",
    name: "Landing Page",
    desc: "Halaman promosi sederhana dengan hero dan tombol aksi.",
    language: "website",
    files: [
      {
        name: "index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>Produk Saya</title><link rel="stylesheet" href="style.css"></head>
<body>
  <section class="hero">
    <h1>Produk Hebat untuk Anda 🚀</h1>
    <p>Solusi mudah, cepat, dan gratis untuk kebutuhan harian Anda.</p>
    <a class="cta" href="#">Mulai Sekarang</a>
  </section>
</body>
</html>`,
      },
      {
        name: "style.css",
        language: "css",
        content: `body { margin: 0; font-family: sans-serif; }
.hero { text-align: center; padding: 80px 20px; background: #eef4ff; }
.hero h1 { color: #1e3a8a; font-size: 36px; }
.cta { display: inline-block; margin-top: 16px; background: #2563EB; color: #fff; padding: 12px 28px; border-radius: 999px; text-decoration: none; font-weight: bold; }`,
      },
      { name: "script.js", language: "javascript", content: `console.log("Landing page siap!");` },
    ],
  },
  {
    id: "analisis-nilai",
    name: "Analisis Nilai Siswa (Python)",
    desc: "Hitung rata-rata, nilai tertinggi, dan kelulusan dari daftar nilai.",
    language: "python",
    files: [
      {
        name: "main.py",
        language: "python",
        content: `nilai = [85, 72, 90, 65, 78, 95, 60, 88]
print("Daftar nilai:", nilai)
print("Rata-rata:", sum(nilai) / len(nilai))
print("Tertinggi:", max(nilai))
print("Terendah:", min(nilai))

lulus = [n for n in nilai if n >= 70]
print(f"Lulus: {len(lulus)} dari {len(nilai)} siswa")`,
      },
    ],
  },
  {
    id: "tebak-angka",
    name: "Tebak Angka (Python)",
    desc: "Permainan tebak angka dengan petunjuk lebih besar/kecil.",
    language: "python",
    files: [
      {
        name: "main.py",
        language: "python",
        content: `import random

rahasia = random.randint(1, 20)
print("Saya memikirkan angka 1-20. Coba tebak!")

for percobaan in range(1, 6):
    tebak = int(input(f"Percobaan {percobaan}: "))
    if tebak == rahasia:
        print("🎉 Benar! Angkanya", rahasia)
        break
    elif tebak < rahasia:
        print("Terlalu kecil!")
    else:
        print("Terlalu besar!")
else:
    print("Kesempatan habis. Angkanya", rahasia)`,
      },
    ],
  },
  {
    id: "fizzbuzz",
    name: "FizzBuzz (JavaScript)",
    desc: "Latihan logika klasik untuk pemula.",
    language: "javascript",
    files: [
      {
        name: "main.js",
        language: "javascript",
        content: `for (let i = 1; i <= 20; i++) {
  if (i % 15 === 0) console.log("FizzBuzz");
  else if (i % 3 === 0) console.log("Fizz");
  else if (i % 5 === 0) console.log("Buzz");
  else console.log(i);
}`,
      },
    ],
  },
  {
    id: "laporan-sql",
    name: "Laporan Nilai (SQL)",
    desc: "Query laporan: rata-rata per kelas dan peringkat siswa.",
    language: "sql",
    files: [
      {
        name: "query.sql",
        language: "sql",
        content: `-- Rata-rata nilai per kelas
SELECT kelas, COUNT(*) AS jumlah, ROUND(AVG(nilai), 1) AS rata_rata
FROM siswa
GROUP BY kelas
ORDER BY rata_rata DESC;`,
      },
    ],
  },
  {
    id: "profil-json",
    name: "Profil JSON",
    desc: "Contoh data JSON profil pengguna yang valid.",
    language: "json",
    files: [
      {
        name: "data.json",
        language: "json",
        content: `{
  "nama": "Yuga",
  "pekerjaan": "Programmer",
  "keahlian": ["PHP", "JavaScript", "Python"],
  "aktif": true
}`,
      },
    ],
  },
  {
    id: "halo-c",
    name: "Halo Dunia (C)",
    desc: "Program C pertama: cetak teks dan perulangan.",
    language: "c",
    files: [
      {
        name: "main.c",
        language: "c",
        content: `#include <stdio.h>

int main() {
    printf("Halo dari bahasa C!\\n");
    int total = 0;
    for (int i = 1; i <= 10; i++) total += i;
    printf("Jumlah 1..10 = %d\\n", total);
    return 0;
}`,
      },
    ],
  },
];
