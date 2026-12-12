import { ImageResponse } from "next/og";

import { MARK_TILES } from "@/components/layout/logo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iOS: the tile mark on a full-bleed dark square. */
const AppleIcon = () =>
  new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#1c1917",
      }}
    >
      <svg width="120" height="120" viewBox="6 6 20 20">
        {MARK_TILES.map(([x, y], index) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="7"
            height="7"
            rx="1.75"
            fill={index === 1 ? "#ea580c" : "#fafaf9"}
          />
        ))}
      </svg>
    </div>,
    size,
  );

export default AppleIcon;
