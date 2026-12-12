import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { MARK_TILES } from "@/components/layout/logo";
import { siteConfig } from "@/lib/site-config";

export const ogSize = { width: 1200, height: 630 };

const fontsDir = join(process.cwd(), "assets", "fonts");
const fonts = Promise.all([
  readFile(join(fontsDir, "Inter-SemiBold.woff")),
  readFile(join(fontsDir, "Inter-Medium.woff")),
]);

const colors = {
  background: "#0c0a09",
  foreground: "#fafaf9",
  muted: "#a8a29e",
  accent: "#fb923c",
  tile: "#f97316",
  border: "#292524",
  glow: "#2a1709",
};

/** Renders the ToolRoom mark (2×2 tiles, one in the accent color) for share images. */
const Mark = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <rect width="32" height="32" rx="8" fill={colors.foreground} />
    {MARK_TILES.map(([x, y], index) => (
      <rect
        key={`${x}-${y}`}
        x={x}
        y={y}
        width="7"
        height="7"
        rx="1.75"
        fill={index === 1 ? colors.tile : colors.background}
      />
    ))}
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
  const [semibold, medium] = await fonts;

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
        backgroundImage: `radial-gradient(circle at 85% 0%, ${colors.glow} 0%, ${colors.background} 55%)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Mark size={64} />
        <div
          style={{
            display: "flex",
            fontWeight: 600,
            fontSize: 40,
            letterSpacing: "-0.02em",
          }}
        >
          {siteConfig.name}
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
            fontWeight: 600,
            fontSize: title.length > 28 ? 72 : 88,
            lineHeight: 1.05,
            letterSpacing: "-0.035em",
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
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
        { name: "Inter", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
};
