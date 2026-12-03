import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Daftar Gratis",
  description:
    "Buat akun Web Code Playground gratis: simpan project tanpa batas, bagikan lewat tautan, dan fork contoh kode dari komunitas.",
  robots: { index: false, follow: true },
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
