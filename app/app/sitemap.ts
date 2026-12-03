import type { MetadataRoute } from "next";
import { loadState } from "@/lib/store";

// Sitemap diperbarui berkala: halaman statis + SEMUA project publik
// (/p/{slug}) supaya contoh kode bisa ditemukan mesin pencari.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://web-code-playground.yogalab.my.id").replace(/\/$/, "");
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/bahasa`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/template`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];
  try {
    const state = await loadState();
    for (const p of state.projects) {
      if (p.visibility !== "public") continue;
      entries.push({
        url: `${base}/p/${p.slug}`,
        lastModified: new Date(p.updatedAt),
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
  } catch {
    // Bila state gagal dimuat, sitemap statis tetap dilayani.
  }
  return entries;
}
