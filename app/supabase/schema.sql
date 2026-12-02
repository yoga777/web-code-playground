-- ============================================================
-- Web Code Playground — Skema Supabase
-- Jalankan file ini di Supabase Dashboard → SQL Editor → Run.
-- Pola yang sama seperti UndanganKita: seluruh state aplikasi
-- disimpan sebagai SATU baris JSONB di tabel app_state.
-- ============================================================

create table if not exists public.app_state (
  id         int primary key,
  state      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Baris tunggal (id = 1) akan dibuat otomatis oleh aplikasi saat pertama kali
-- berjalan, jadi tidak perlu INSERT manual.

-- Aplikasi mengakses tabel ini lewat REST API memakai SERVICE ROLE KEY
-- dari server (API routes Next.js), bukan dari browser.
-- Karena itu RLS boleh diaktifkan tanpa policy publik:
alter table public.app_state enable row level security;

-- (Opsional) Izinkan service role mengakses penuh — service role secara
-- default melewati RLS, jadi langkah ini hanya pengaman tambahan.
-- Selesai. Setelah ini, redeploy di Vercel.
