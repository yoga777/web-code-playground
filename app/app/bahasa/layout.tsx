import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pilih Bahasa Pemrograman",
  description:
    "Mulai project baru dalam 11 bahasa: Website (HTML/CSS/JS), JavaScript, TypeScript, Python, SQL, JSON, PHP, Java, C, C++, dan Go. Semuanya bisa dijalankan langsung di browser atau server eksekusi.",
  alternates: { canonical: "/bahasa" },
};

export default function BahasaLayout({ children }: { children: React.ReactNode }) {
  return children;
}
