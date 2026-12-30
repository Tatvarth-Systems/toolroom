import { qrGrid, qrPath } from "@/lib/qr";

export type ReviewLink = { url?: string; error?: string; warning?: string };

/** Hosts that Google uses for links to a business. */
const GOOGLE =
  /^(?:g\.page|goo\.gl|maps\.app\.goo\.gl|share\.google|(?:[\w-]+\.)*google\.[a-z.]{2,6})$/;

/** Checks a review link that the visitor copied from Google. */
export const readReviewLink = (text: string): ReviewLink => {
  const value = text.trim();
  if (!value) return {};
  let url: URL;
  try {
    url = new URL(/^https?:/i.test(value) ? value : `https://${value}`);
  } catch {
    return { error: "This isn't a web address. Copy the whole link." };
  }
  if (/\s/.test(value) || !url.hostname.includes("."))
    return { error: "This isn't a web address. Copy the whole link." };
  if (!GOOGLE.test(url.hostname))
    return {
      url: url.href,
      warning:
        "This link doesn't lead to Google. Check that it is the one you want.",
    };
  if (url.hostname === "g.page" && !/\/review\/?$/.test(url.pathname))
    return {
      url: url.href,
      warning:
        "This opens your profile, not the box for a review. The link under Get more reviews ends in /review.",
    };
  return { url: url.href };
};

export type Wording = {
  value: string;
  label: string;
  title: string;
  hint: string;
};

/** Texts for the card. None of them asks for a good review, because Google doesn't allow that. */
export const WORDINGS: readonly Wording[] = [
  {
    value: "en",
    label: "English",
    title: "How was your visit?",
    hint: "Scan the code and review us on Google",
  },
  {
    value: "hi",
    label: "Hindi",
    title: "आपका अनुभव कैसा रहा?",
    hint: "कोड स्कैन करें और Google पर रिव्यू लिखें",
  },
  {
    value: "mr",
    label: "Marathi",
    title: "तुमचा अनुभव कसा होता?",
    hint: "कोड स्कॅन करा आणि Google वर रिव्ह्यू लिहा",
  },
];

export type Size = {
  value: string;
  label: string;
  /** Millimetres. */
  width: number;
  height: number;
  /** Cards on one A4 sheet, side by side and below each other. */
  columns: number;
  rows: number;
};

export const SIZES: readonly Size[] = [
  {
    value: "a6",
    label: "Counter card (A6, 4 per sheet)",
    width: 105,
    height: 148,
    columns: 2,
    rows: 2,
  },
  {
    value: "a5",
    label: "Table card (A5)",
    width: 148,
    height: 210,
    columns: 1,
    rows: 1,
  },
  {
    value: "a4",
    label: "Poster (A4)",
    width: 210,
    height: 297,
    columns: 1,
    rows: 1,
  },
  {
    value: "card",
    label: "Hand-out card (85 × 55 mm, 10 per sheet)",
    width: 85,
    height: 55,
    columns: 2,
    rows: 5,
  },
];

export type Card = {
  url: string;
  name: string;
  title: string;
  hint: string;
  thanks: string;
  color: string;
  size: Size;
};

/** Measures a text in a bold or a plain font of 1 unit. */
export type Measure = (text: string, isBold: boolean) => number;

/** Escapes text for SVG. */
const escape = (text: string): string =>
  text
    .replace(/[\p{Cc}]/gu, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Breaks a text into as few lines as its largest fitting size allows. */
export const fitText = (
  text: string,
  width: number,
  height: number,
  largest: number,
  isBold: boolean,
  measure: Measure,
): { lines: string[]; size: number } => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return { lines: [], size: largest };
  const widths = words.map((word) => measure(word, isBold));
  const gap = measure(" ", isBold);
  for (let size = largest; ; size *= 0.94) {
    const lines: string[] = [];
    let line = "";
    let used = 0;
    let isTooWide = false;
    words.forEach((word, index) => {
      const own = widths[index] * size;
      if (own > width) isTooWide = true;
      if (line && used + gap * size + own > width) {
        lines.push(line);
        line = word;
        used = own;
      } else {
        used += (line ? gap * size : 0) + own;
        line = line ? `${line} ${word}` : word;
      }
    });
    lines.push(line);
    const isFitting = !isTooWide && lines.length * size * LINE <= height;
    if (isFitting || size < largest / 8) return { lines, size };
  }
};

/** Height of a line in font sizes. Devanagari needs room above and below. */
const LINE = 1.3;

const FONT =
  "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'Noto Sans Devanagari', 'Nirmala UI', Arial, sans-serif";

/** Picks black or white letters, whichever can be read better on a color. */
export const inkOn = (color: string): "#ffffff" | "#1c1917" => {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const part = parseInt(color.slice(start, start + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  const light = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return 1.05 / (light + 0.05) >= (light + 0.05) / 0.06 ? "#ffffff" : "#1c1917";
};

/** Units per millimetre. Fonts of a few units would get the wide letter spacing meant for tiny print. */
const SCALE = 10;

/** Draws the card as an SVG in its real size. */
export const cardSvg = (card: Card, measure: Measure): string => {
  const width = card.size.width * SCALE;
  const height = card.size.height * SCALE;
  const parts: string[] = [];
  /** Adds a text block around a middle line and gives its height. */
  const write = (
    text: string,
    box: { x: number; y: number; width: number; height: number },
    largest: number,
    color: string,
    {
      isBold = false,
      anchor = "middle",
    }: { isBold?: boolean; anchor?: "middle" | "start" } = {},
  ) => {
    const { lines, size } = fitText(
      text,
      box.width,
      box.height,
      largest,
      isBold,
      measure,
    );
    const top = box.y + (box.height - lines.length * size * LINE) / 2;
    const x = anchor === "middle" ? box.x + box.width / 2 : box.x;
    lines.forEach((line, index) =>
      parts.push(
        `<text x="${x.toFixed(2)}" y="${(top + (index + 0.92) * size * LINE - size * 0.15).toFixed(2)}" font-size="${size.toFixed(2)}" font-weight="${isBold ? 700 : 400}" text-anchor="${anchor}" fill="${color}">${escape(line)}</text>`,
      ),
    );
  };
  /** Adds the QR code. Its margin is part of the grid. */
  const code = (x: number, y: number, side: number) => {
    const grid = qrGrid(card.url);
    parts.push(
      `<g transform="translate(${x} ${y}) scale(${side / grid.length})" shape-rendering="crispEdges"><path d="${qrPath(grid)}" fill="#000"/></g>`,
    );
  };
  const ink = inkOn(card.color);
  const dark = "#1c1917";

  if (width > height) {
    const side = height * 0.78;
    parts.push(
      `<rect width="${width}" height="${height * 0.05}" fill="${card.color}"/>`,
    );
    code(width - side - 2 * SCALE, (height - side) / 2 + SCALE, side);
    const box = { x: 5 * SCALE, width: width - side - 9 * SCALE };
    write(
      card.name,
      { ...box, y: height * 0.1, height: height * 0.24 },
      5 * SCALE,
      dark,
      { isBold: true, anchor: "start" },
    );
    write(
      card.title,
      { ...box, y: height * 0.36, height: height * 0.26 },
      4.4 * SCALE,
      dark,
      { isBold: true, anchor: "start" },
    );
    write(
      card.hint,
      { ...box, y: height * 0.62, height: height * 0.2 },
      3 * SCALE,
      dark,
      { anchor: "start" },
    );
    write(
      card.thanks,
      { ...box, y: height * 0.82, height: height * 0.12 },
      2.8 * SCALE,
      "#57534e",
      { anchor: "start" },
    );
  } else {
    // Everything below is a share of the card's width, so all portrait sizes look alike.
    const unit = width / 100;
    const top = height * 0.18;
    const side = Math.min(66 * unit, height * 0.47);
    const box = { x: 8 * unit, width: 84 * unit };
    parts.push(`<rect width="${width}" height="${top}" fill="${card.color}"/>`);
    write(
      card.name,
      { ...box, y: height * 0.02, height: top - height * 0.04 },
      10 * unit,
      ink,
      { isBold: true },
    );
    write(
      card.title,
      { ...box, y: height * 0.2, height: height * 0.13 },
      8 * unit,
      dark,
      { isBold: true },
    );
    code((width - side) / 2, height * 0.335, side);
    write(
      card.hint,
      { ...box, y: height * 0.81, height: height * 0.09 },
      5 * unit,
      dark,
    );
    write(
      card.thanks,
      { ...box, y: height * 0.905, height: height * 0.06 },
      4 * unit,
      "#57534e",
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${card.size.width}mm" height="${card.size.height}mm" viewBox="0 0 ${width} ${height}" font-family="${FONT}"><rect width="${width}" height="${height}" fill="#fff"/>${parts.join("")}</svg>`;
};
