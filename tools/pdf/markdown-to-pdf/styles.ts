import { PAPERS, type Size } from "../_kit/paper";
import type { PrintSettings } from "./logic";

/** White edge in millimeters. */
const MARGINS = { narrow: 12, normal: 20, wide: 30 } as const;

/** Letter size in points. */
const SIZES = { small: 9.5, normal: 11, large: 13 } as const;

const FONTS = {
  sans: 'var(--font-inter), "Noto Sans", "Noto Sans Devanagari", system-ui, sans-serif',
  serif:
    'Georgia, "Times New Roman", "Noto Serif", "Noto Serif Devanagari", serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Noto Sans Devanagari", monospace',
} as const;

/** White tick for the boxes of finished tasks. */
const TICK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' fill='none' stroke='white' stroke-width='2'%3E%3Cpath d='m2.5 6.5 2.5 2.5 4.5-6'/%3E%3C/svg%3E")`;

/** Gives the size of the paper in millimeters, the way it lies. */
export const paperOf = ({
  paper,
  isLandscape,
}: Pick<PrintSettings, "paper" | "isLandscape">): Size => {
  const { width, height } = PAPERS.find(({ value }) => value === paper)!;
  return isLandscape ? { width: height, height: width } : { width, height };
};

/** Gives the white edge in millimeters. */
export const marginOf = ({ margin }: Pick<PrintSettings, "margin">): number =>
  MARGINS[margin];

/** Writes the styles that the preview and the printed copy share, and the setup of the paper. */
export const documentStyles = (settings: PrintSettings): string => {
  const { width, height } = paperOf(settings);
  const margin = marginOf(settings);
  const number = settings.hasPageNumbers
    ? `@bottom-center { content: counter(page) " / " counter(pages); font: 8pt ${FONTS.sans.replace("var(--font-inter), ", "")}; color: #57534e; }`
    : "";
  return `
.md-sheet {
  color-scheme: light;
  color: #1c1917;
  background: #fff;
  font: ${SIZES[settings.size]}pt/1.55 ${FONTS[settings.font]};
  overflow-wrap: break-word;

  & > :first-child { margin-top: 0; }
  & > :last-child { margin-bottom: 0; }
  & :is(p, ul, ol, dl, blockquote, pre, table) { margin: 0 0 0.85em; }
  & :is(h1, h2, h3, h4, h5, h6) { margin: 1.5em 0 0.5em; font-family: inherit; font-weight: 650; letter-spacing: normal; line-height: 1.25; break-after: avoid; break-inside: avoid; }
  & h1 { font-size: 1.9em; }
  & h2 { font-size: 1.45em; padding-bottom: 0.2em; border-bottom: 1px solid #d6d3d1; }
  & h3 { font-size: 1.2em; }
  & :is(h4, h5, h6) { font-size: 1em; }
  & :is(p, li, blockquote) { orphans: 3; widows: 3; }
  & a[href] { color: #1d4ed8; text-decoration: underline; text-underline-offset: 0.15em; }
  & ul { list-style: disc; padding-left: 1.6em; }
  & ol { list-style: decimal; padding-left: 1.6em; }
  & ul ul { list-style: circle; }
  & li { margin: 0.2em 0; }
  & li > :is(ul, ol) { margin: 0.2em 0; }
  & li:has(> input) { list-style: none; }
  & li > input { appearance: none; width: 0.9em; height: 0.9em; margin: 0 0.5em 0 -1.4em; vertical-align: -0.08em; border: 1px solid #57534e; border-radius: 2px; }
  & li > input:checked { background: #44403c ${TICK} center / 100% no-repeat; }
  & blockquote { padding-left: 1em; border-left: 3px solid #d6d3d1; color: #57534e; }
  & blockquote > :last-child { margin-bottom: 0; }
  & :is(code, kbd, samp) { font: 0.88em ${FONTS.mono}; background: #f5f5f4; padding: 0.1em 0.3em; border-radius: 3px; }
  & pre { padding: 0.8em 1em; border: 1px solid #e7e5e4; border-radius: 5px; background: #fafaf9; line-height: 1.45; white-space: pre-wrap; overflow-wrap: anywhere; }
  & pre code { padding: 0; background: none; }
  & table { width: auto; max-width: 100%; border-collapse: collapse; font-size: 0.93em; }
  & thead { display: table-header-group; }
  & tr { break-inside: avoid; }
  & :is(th, td) { padding: 0.35em 0.7em; border: 1px solid #d6d3d1; vertical-align: top; }
  & th { background: #f5f5f4; font-weight: 600; }
  & th:not([align]) { text-align: left; }
  & img { display: inline-block; max-width: 100%; max-height: ${Math.floor(height - margin * 2 - 12)}mm; object-fit: contain; break-inside: avoid; }
  & hr { margin: 1.6em 0; border: 0; border-top: 1px solid #d6d3d1; }
  & :is(strong, b) { font-weight: 650; }
  & details > summary { font-weight: 600; }
  & .no-picture { display: inline-block; padding: 0.3em 0.7em; border: 1px dashed #a8a29e; color: #57534e; font-size: 0.9em; }
  & .contents-list { margin: 1.2em 0 1.8em; }
  & .contents-list p { margin: 0 0 0.4em; font-weight: 650; }
  & .contents-list ul { list-style: none; padding: 0; margin: 0; }
  & .contents-list a { color: inherit; text-decoration: none; }
  & .depth-1 { padding-left: 1.4em; }
  & .depth-2 { padding-left: 2.8em; }
  & .page-break { break-after: page; }
  & .page-break + * { margin-top: 0; }
  & .page-break:last-child { display: none; }
  ${settings.hasChapters ? "& > h1:not(:first-child) { break-before: page; margin-top: 0; }" : ""}
}
.md-sheet.is-preview {
  width: ${width}mm;
  min-height: ${height}mm;
  padding: ${margin}mm;
  contain: layout paint;

  & .page-break { margin: 1.5em -${margin}mm; border-top: 2px dashed #a8a29e; }
  ${settings.hasChapters ? `& > h1:not(:first-child)::before { content: ""; display: block; margin: 0 -${margin}mm 1.5em; border-top: 2px dashed #a8a29e; }` : ""}
}
@media print {
  @page { size: ${width}mm ${height}mm; margin: ${margin}mm; ${number} }
  .print-only.md-sheet { page: auto; }
}`;
};
