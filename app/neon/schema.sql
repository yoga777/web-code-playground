-- ============================================================
-- Web Code Playground — Skema Neon Postgres
-- Jalankan di Neon Console → SQL Editor → Run.
-- Sebenarnya tabel ini DIBUAT OTOMATIS oleh aplikasi saat
-- pertama berjalan (create table if not exists), jadi langkah
-- ini opsional — berguna bila ingin menyiapkan tabel lebih dulu.
-- Seluruh state aplikasi = SATU baris JSONB di app_state (id = 1).
--
-- Catatan migrasi dari Supabase: bila DATABASE_URL terisi dan
-- env Supabase juga masih terisi, aplikasi otomatis mengimpor
-- state dari Supabase ke Neon SATU KALI saat Neon masih kosong.
-- Setelah itu Neon yang melayani; Supabase hanya fallback bila
-- DATABASE_URL dikosongkan lagi.
-- ============================================================
create table if not exists app_state (
  id int primary key,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
