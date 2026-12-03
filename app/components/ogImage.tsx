import { ImageResponse } from "next/og";

// Pembangkit gambar Open Graph 1200x630 (untuk WA/FB/X/Google).
// Dirender Next saat runtime dari JSX — tidak ada file biner yang
// perlu disimpan di repo. Dipakai beranda & halaman project publik.
export function ogImageResponse(opts: { title: string; subtitle: string; chip?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          backgroundColor: "#2563EB",
          padding: "72px",
          position: "relative",
        }}
      >
        {opts.chip ? (
          <div
            style={{
              position: "absolute",
              top: "56px",
              right: "72px",
              display: "flex",
              backgroundColor: "#1D4ED8",
              color: "#BFDBFE",
              fontSize: "26px",
              fontFamily: "monospace",
              padding: "14px 22px",
              borderRadius: "12px",
            }}
          >
            {opts.chip}
          </div>
        ) : null}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "150px",
            height: "150px",
          backgroundColor: "#ffffff",
            borderRadius: "32px",
            color: "#2563EB",
            fontSize: "64px",
            fontWeight: 700,
            fontFamily: "monospace",
          }}
        >
          {"</>"}
        </div>
        <div
          style={{
            display: "flex",
            color: "#ffffff",
            fontSize: "72px",
            fontWeight: 700,
            lineHeight: 1.12,
            marginTop: "44px",
          }}
        >
          {opts.title}
        </div>
        <div style={{ display: "flex", color: "#DBEAFE", fontSize: "33px", marginTop: "22px", lineHeight: 1.35 }}>
          {opts.subtitle}
        </div>
        <div style={{ display: "flex", color: "#BFDBFE", fontSize: "27px", fontFamily: "monospace", marginTop: "54px" }}>
          web-code-playground.yogalab.my.id
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
