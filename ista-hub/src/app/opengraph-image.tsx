import { ImageResponse } from "next/og";

export const alt = "ISTA Hub - Gestion Académique";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #0EA5E9 100%)",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            padding: "40px 60px",
            background: "rgba(255, 255, 255, 0.08)",
            borderRadius: "24px",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div
            style={{
              fontSize: "56px",
              fontWeight: 800,
              color: "#FFFFFF",
              letterSpacing: "-0.02em",
              textAlign: "center",
              lineHeight: 1.1,
            }}
          >
            ISTA Hub
          </div>
          <div
            style={{
              fontSize: "22px",
              fontWeight: 500,
              color: "#94A3B8",
              textAlign: "center",
              lineHeight: 1.4,
              maxWidth: "500px",
            }}
          >
            Plateforme de gestion académique
          </div>
          <div
            style={{
              fontSize: "16px",
              fontWeight: 400,
              color: "#38BDF8",
              textAlign: "center",
              marginTop: "8px",
              padding: "8px 20px",
              borderRadius: "100px",
              background: "rgba(56, 189, 248, 0.12)",
              border: "1px solid rgba(56, 189, 248, 0.2)",
            }}
          >
            ISTA Kasba Tadla • OFPPT
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            bottom: "24px",
            right: "32px",
            fontSize: "13px",
            color: "rgba(148, 163, 184, 0.5)",
            fontWeight: 400,
          }}
        >
          ista-hub.vercel.app
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
