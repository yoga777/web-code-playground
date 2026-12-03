import type { Metadata } from "next";
import { loadState } from "@/lib/store";
import { languageDef } from "@/lib/catalog";

// Metadata per project publik: judul, deskripsi & OG mengikuti isi
// project-nya — tautan yang dibagikan ke WA/sosmed/Google tampil
// dengan judul & ringkasan yang benar, bukan judul generik situs.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const state = await loadState();
    const p = state.projects.find((x) => x.slug === slug && x.visibility !== "private");
    if (p) {
      const lang = languageDef(p.language)?.name || p.language;
      const owner = state.users.find((u) => u.id === p.ownerId)?.name || "pengguna";
      const title = `${p.title} (${lang})`;
      const description = `Contoh kode ${lang} oleh ${owner}: "${p.title}". Buka, jalankan langsung di browser, dan fork untuk mengedit — gratis di Web Code Playground.`;
      return {
        title,
        description,
        alternates: { canonical: `/p/${slug}` },
        openGraph: {
          type: "article",
          title: `${title} — Web Code Playground`,
          description,
          url: `/p/${slug}`,
          images: [{ url: `/p/${slug}/opengraph-image`, width: 1200, height: 630, alt: p.title }],
        },
        twitter: { card: "summary_large_image", title: `${title} — Web Code Playground`, description, images: [`/p/${slug}/opengraph-image`] },
      };
    }
  } catch {
    // Jatuh ke metadata bawaan situs bila state gagal dimuat.
  }
  return { title: "Lihat Code" };
}

export default function PublicProjectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
