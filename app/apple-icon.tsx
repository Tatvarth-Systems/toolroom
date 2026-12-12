import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iOS: the toolbox mark on a full-bleed accent tile. */
const AppleIcon = () =>
  new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#e8590c",
      }}
    >
      <svg width="132" height="132" viewBox="4 4 24 24">
        <path
          d="M12 11V9.5A1.5 1.5 0 0 1 13.5 8h5A1.5 1.5 0 0 1 20 9.5V11"
          stroke="#fff"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <rect
          x="7"
          y="11"
          width="18"
          height="13"
          rx="2.5"
          stroke="#fff"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M7 16.5h18M14 16.5v2h4v-2"
          stroke="#fff"
          strokeWidth="2"
          fill="none"
          strokeLinejoin="round"
        />
      </svg>
    </div>,
    size,
  );

export default AppleIcon;
