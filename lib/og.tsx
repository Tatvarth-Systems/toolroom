import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/site-config";

export const ogSize = { width: 1200, height: 630 };

const fontsDir = join(process.cwd(), "assets", "fonts");
const fonts = Promise.all([
  readFile(join(fontsDir, "BricolageGrotesque-Bold.woff")),
  readFile(join(fontsDir, "Inter-Medium.woff")),
]);

const colors = {
  background: "#151311",
  grid: "#24201c",
  foreground: "#f5f2ee",
  muted: "#a39b91",
  accent: "#ff7a3d",
  border: "#2e2a26",
};

/** Renders the ToolRoom mark (toolbox on an accent tile) for share images. */
const Mark = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <rect width="32" height="32" rx="8" fill="#e8590c" />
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
);

/** Renders a 1200×630 branded share image with an optional eyebrow, a title and a subtitle. */
export const renderOgImage = async ({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
}): Promise<ImageResponse> => {
  const [bricolage, inter] = await fonts;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        color: colors.foreground,
        fontFamily: "Inter",
        backgroundColor: colors.background,
        backgroundImage: `linear-gradient(to right, ${colors.grid} 1px, transparent 1px), linear-gradient(to bottom, ${colors.grid} 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Mark size={64} />
        <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: 44 }}>
          <span>Tool</span>
          <span style={{ color: colors.accent }}>Room</span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {eyebrow && (
          <div style={{ display: "flex", fontSize: 30, color: colors.accent }}>
            {eyebrow}
          </div>
        )}
        <div
          style={{
            display: "flex",
            fontFamily: "Bricolage",
            fontSize: title.length > 28 ? 76 : 96,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 36,
            lineHeight: 1.35,
            color: colors.muted,
            maxWidth: 980,
          }}
        >
          {subtitle}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: `1px solid ${colors.border}`,
          paddingTop: 28,
          fontSize: 26,
          color: colors.muted,
        }}
      >
        <span>{new URL(siteConfig.url).host}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: "#4ade80",
            }}
          />
          Free · Runs in your browser
        </span>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Bricolage", data: bricolage, weight: 700, style: "normal" },
        { name: "Inter", data: inter, weight: 500, style: "normal" },
      ],
    },
  );
};
