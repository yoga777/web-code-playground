# Web Code Playground

Tulis, jalankan, dan bagikan kode langsung dari browser — tanpa server, tanpa login, semua gratis.

**Live:** https://yoga777.github.io/web-code-playground/

## Fitur

- Editor multi-file/tab untuk 12 bahasa: HTML, CSS, JavaScript, TypeScript, Python, PHP, Java, C, C++, Go, SQL, JSON
- Eksekusi 100% di browser: live preview HTML/CSS/JS di iframe sandbox, JavaScript/TypeScript, Python (Pyodide), SQL (sql.js), validator JSON
- PHP, Java, C, C++, dan Go tersedia sebagai mode editor
- Katalog 9 template siap pakai
- Project tersimpan lokal di browser (localStorage): simpan, buka, duplikat, hapus, cari
- Unduh project sebagai 1 file HTML atau ZIP
- Bagikan project lewat tautan dengan kode tertanam di URL (hash `#bagi=…`)
- UI Bahasa Indonesia, ramah pemula: masuk langsung ke playground, toolbar ringkas, panduan 3 langkah, tab Kode/Hasil di HP

## Menjalankan lokal

Cukup buka `index.html` di browser modern, atau layani folder ini dengan server statis apa pun.

## Teknologi

Satu file HTML statis (editor CodeMirror via CDN, Pyodide untuk Python, sql.js untuk SQL) — dapat di-host di GitHub Pages atau hosting statis mana pun.
