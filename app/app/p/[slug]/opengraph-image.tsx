import { loadState } from "@/lib/store";
import { languageDef } from "@/lib/catalog";
import { ogImageResponse } from "@/components/ogImage";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Contoh kode di Web Code Playground";

// Gambar OG khusus per project: judul project + bahasanya, supaya
// tautan yang dibagikan tampil menarik dan jelas isinya.
export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const state = await loadState();
    const p = state.projects.find((x) => x.slug === slug && x.visibility !== "private");
    if (p) {
      const lang = languageDef(p.language)?.name || p.language;
      const owner = state.users.find((u) => u.id === p.ownerId)?.name || "pengguna";
      return ogImageResponse({
        title: p.title,
        subtitle: `Contoh kode ${lang} oleh ${owner} — buka, jalankan, dan fork gratis`,
        chip: lang,
      });
    }
  } catch {
    // Jatuh ke gambar generik di bawah.
  }
  return ogImageResponse({
    title: "Web Code Playground",
    subtitle: "Tulis & jalankan kode online — 11 bahasa, gratis, tanpa instal",
  });
}
