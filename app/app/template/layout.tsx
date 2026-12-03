import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Template Siap Pakai",
  description:
    "Mulai lebih cepat dari template siap pakai: kalkulator, daftar tugas (to-do), landing page, FizzBuzz, dan lainnya. Buka, jalankan, lalu ubah sesukamu — gratis.",
  alternates: { canonical: "/template" },
};

export default function TemplateLayout({ children }: { children: React.ReactNode }) {
  return children;
}
