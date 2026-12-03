import { ogImageResponse } from "@/components/ogImage";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Web Code Playground — tulis & jalankan kode online gratis";

export default function OpengraphImage() {
  return ogImageResponse({
    title: "Web Code Playground",
    subtitle: "Tulis & jalankan kode online — 11 bahasa, gratis, tanpa instal",
    chip: 'print("Halo!")',
  });
}
