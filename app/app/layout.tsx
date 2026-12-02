import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";

export const viewport: Viewport = { themeColor: "#2563EB" };
import "./globals.css";
import Header from "@/components/Header";
import { THEME_INIT_SCRIPT } from "@/lib/themeClient";

// Sistem tipografi (taste: satu sistem, berkarakter untuk developer tool):
// Space Grotesk = display (logo & judul), Inter = UI/teks, JetBrains Mono =
// label teknis & angka statistik (tabular). Dimuat via next/font, display swap.
const fontDisplay = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});
const fontSans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});
const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const TITLE = "Web Code Playground — Tulis & Jalankan Kode Online Gratis (HTML, CSS, JS, Python, SQL)";
const DESC =
  "Playground kode online gratis dan ramah pemula: tulis & jalankan HTML, CSS, JavaScript, Python, dan SQL langsung di browser. Tanpa instal, tanpa biaya — semua fitur gratis.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESC,
  keywords: ["code playground", "jalankan kode online", "editor kode online", "belajar coding", "html css js online", "python online", "sql online"],
  robots: { index: true, follow: true },
  other: { "page-type": "software", "site-kind": "software" },
  alternates: { canonical: SITE_URL + "/" },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%232563EB'/><text x='32' y='42' font-family='monospace' font-size='26' font-weight='bold' fill='white' text-anchor='middle'>&lt;/&gt;</text></svg>" },
    ],
    apple: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL + "/",
    siteName: "Web Code Playground",
    title: TITLE,
    description: DESC,
    images: [{ url: "/favicon.svg", width: 1200, height: 630, alt: "Web Code Playground" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["/favicon.svg"],
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Web Code Playground",
  url: SITE_URL + "/",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  inLanguage: "id",
  offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
  description: DESC,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      data-type="software"
      suppressHydrationWarning
      className={`${fontDisplay.variable} ${fontSans.variable} ${fontMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      </head>
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
