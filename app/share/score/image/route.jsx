import { ImageResponse } from "next/og";
import { readScores, VERDICTS } from "@/lib/site/shareScore";

// The link-preview image WhatsApp, Facebook and X show for a shared score.
// Brand colours as the blog images: deep blue background, amber and white.
export async function GET(request) {
  const { scores, verdict, valid } = readScores(new URL(request.url).searchParams);
  const total = valid ? scores.reduce((a, s) => a + s.score, 0) : null;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#14306B", padding: "60px 80px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", color: "#F2A93B", fontSize: 28, fontWeight: 700, letterSpacing: 2 }}>MY RESEARCH TOPIC CHECK</div>
          {verdict && (
            <div style={{ display: "flex", background: "#F2A93B", color: "#14306B", fontSize: 26, fontWeight: 700, padding: "8px 22px", borderRadius: 999 }}>
              {VERDICTS[verdict]}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {scores.map((s) => (
            <div key={s.key} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", width: 260, color: "#FFFFFF", fontSize: 36, fontWeight: 600 }}>{s.name}</div>
              <div style={{ display: "flex", gap: 12 }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} style={{ display: "flex", width: 92, height: 30, borderRadius: 8, background: s.score && i <= s.score ? "#F2A93B" : "#2B4A8A" }} />
                ))}
              </div>
              <div style={{ display: "flex", marginLeft: 28, color: "#FFFFFF", fontSize: 36, fontWeight: 700 }}>{s.score ? `${s.score}/5` : "–"}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#FFFFFF", fontSize: 28 }}>
          <div style={{ display: "flex" }}>{total ? `${total}/20 · Check your own topic free` : "Check your own topic free"}</div>
          <div style={{ display: "flex", alignItems: "center", fontWeight: 700 }}>
            <div style={{ display: "flex", width: 12, height: 34, background: "#F2A93B", marginRight: 14 }} />
            Academic Catalyst
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, immutable" } }
  );
}
