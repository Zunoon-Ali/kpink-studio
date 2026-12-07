import { ImageResponse } from "next/og";

export const alt = "K Pink Studio — handmade flowers, keepsakes and thoughtful gifts";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 42,
          background: "#faf8f3",
          color: "#2e2b27",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid #ded4c7",
            background: "#f3f0e8",
          }}
        >
          <div style={{ color: "#b18b68", fontFamily: "Georgia", fontSize: 22, letterSpacing: 9, textTransform: "uppercase" }}>
            Handmade in Karachi
          </div>
          <div style={{ marginTop: 22, color: "#655248", fontFamily: "Georgia", fontSize: 84, letterSpacing: -3 }}>
            K Pink Studio
          </div>
          <div style={{ width: 90, height: 1, marginTop: 20, background: "#b18b68" }} />
          <div style={{ marginTop: 20, color: "#79746d", fontFamily: "Arial", fontSize: 25, letterSpacing: 1 }}>
            Little keepsakes. Big feelings.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
