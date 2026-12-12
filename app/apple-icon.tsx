import { ImageResponse } from "next/og";

import { MARK_ORANGE, toolboxShapes } from "@/components/layout/logo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iOS: the toolbox mark on a full-bleed safety-orange tile. */
const AppleIcon = () =>
  new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: MARK_ORANGE,
      }}
    >
      <svg width="132" height="132" viewBox="4 4 24 24">
        {toolboxShapes("#ffffff")}
      </svg>
    </div>,
    size,
  );

export default AppleIcon;
