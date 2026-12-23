import { parseColor, readableOn } from "@/lib/color";

import { svgUrl } from "../_kit/draw-svg";
import { shade } from "../_kit/shade";

export const STYLES = [
  { value: "plain", label: "Plain" },
  { value: "cross", label: "Crossed" },
  { value: "stripes", label: "Stripes" },
  { value: "gradient", label: "Gradient" },
] as const;

export type Settings = {
  width: number;
  height: number;
  /** Text in the middle; the size when empty. */
  text: string;
  background: string;
  style: (typeof STYLES)[number]["value"];
};

/** Makes text safe inside SVG and HTML. */
const escape = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Returns the text that is shown. */
export const labelOf = ({ text, width, height }: Settings): string =>
  text.trim() || `${width} × ${height}`;

/** Returns a text size that fits both sides. */
export const textSize = (label: string, width: number, height: number) =>
  Math.max(
    1,
    Math.round(
      Math.min(height * 0.4, (width * 0.8) / ([...label].length * 0.6), 160),
    ),
  );

/** Draws the placeholder. */
export const placeholderSvg = (settings: Settings): string => {
  const { width, height, background, style } = settings;
  const label = labelOf(settings);
  const color = readableOn(parseColor(background)!);
  const other = shade(background, color === "#000000" ? -0.08 : 0.08);
  const line = Math.max(1, Math.round(Math.min(width, height) / 150));
  const step = Math.max(4, Math.round(Math.min(width, height) / 12));
  const extra = {
    plain: "",
    cross: `<path d="M0 0 ${width} ${height}M${width} 0 0 ${height}" stroke="${other}" stroke-width="${line * 2}"/>`,
    stripes: `<defs><pattern id="p" width="${step * 2}" height="${step * 2}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h${step}v${step * 2}H0z" fill="${other}"/></pattern></defs><path d="M0 0h${width}v${height}H0z" fill="url(#p)"/>`,
    gradient: `<defs><linearGradient id="p" x2="1" y2="1"><stop stop-color="${background}"/><stop offset="1" stop-color="${shade(background, color === "#000000" ? -0.2 : 0.2)}"/></linearGradient></defs><path d="M0 0h${width}v${height}H0z" fill="url(#p)"/>`,
  }[style];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><path d="M0 0h${width}v${height}H0z" fill="${background}"/>${extra}<text x="50%" y="50%" dy=".35em" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="600" font-size="${textSize(label, width, height)}" fill="${color}">${escape(label)}</text></svg>`;
};

/** Turns the placeholder into an address. "&" is encoded, since HTML would read it as the start of a sign. */
export const placeholderUrl = (settings: Settings): string =>
  svgUrl(placeholderSvg(settings)).replaceAll("&", "%26");

/** Writes an image tag that needs no file. */
export const placeholderHtml = (settings: Settings): string =>
  `<img src="${placeholderUrl(settings)}" width="${settings.width}" height="${settings.height}" alt="">`;
