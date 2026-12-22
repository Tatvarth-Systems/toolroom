import { steadyValues, type Reading } from "./logic";

/** Fonts that come with a certain system or program. */
const FONTS = [
  "Aptos",
  "Arial Black",
  "Bahnschrift",
  "Calibri",
  "Cambria",
  "Candara",
  "Consolas",
  "Comic Sans MS",
  "Futura",
  "Geneva",
  "Gill Sans",
  "Helvetica Neue",
  "Kohinoor Devanagari",
  "Leelawadee UI",
  "Lucida Grande",
  "Mangal",
  "Menlo",
  "Monaco",
  "Nirmala UI",
  "Optima",
  "Palatino",
  "PingFang SC",
  "Roboto",
  "Segoe UI",
  "Ubuntu",
  "Cantarell",
  "DejaVu Sans",
  "Liberation Sans",
  "Noto Sans",
];

/** Offers that TypeScript doesn't know, because not every browser has them. */
type MoreNavigator = Navigator & {
  deviceMemory?: number;
  globalPrivacyControl?: boolean;
  connection?: { effectiveType?: string };
};

/** Returns the SHA-256 of a text as hex. */
const digest = async (text: string): Promise<string> =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)),
    ),
    (byte) => byte.toString(16).padStart(2, "0"),
  ).join("");

/** Finds installed fonts by measuring whether a text changes its width. */
const findFonts = (): string[] => {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return [];
  /** Measures a text in a font. */
  const measure = (font: string) => {
    context.font = `72px ${font}`;
    return context.measureText("mmmMMMwwwWWWiiillIO0&@").width;
  };
  const plain = ["monospace", "serif"].map(
    (base) => [base, measure(base)] as const,
  );
  return FONTS.filter((font) =>
    plain.every(([base, width]) => measure(`"${font}", ${base}`) !== width),
  );
};

/** Asks for the name of the graphics chip. */
const readGraphics = (): string | undefined => {
  const context = document.createElement("canvas").getContext("webgl");
  if (!context) return undefined;
  const info = context.getExtension("WEBGL_debug_renderer_info");
  const name = context.getParameter(
    info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER,
  );
  context.getExtension("WEBGL_lose_context")?.loseContext();
  return name ? String(name) : undefined;
};

/** Makes the small picture that trackers use, which nobody sees. */
const drawHidden = (): string | undefined => {
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 60;
  const context = canvas.getContext("2d");
  if (!context) return undefined;
  context.fillStyle = "#f60";
  context.fillRect(100, 1, 62, 20);
  context.fillStyle = "#069";
  context.font = "16px Arial, sans-serif";
  context.fillText("ToolRoom नमस्ते 😃", 2, 20);
  context.fillStyle = "rgba(102, 204, 0, 0.7)";
  context.font = "18px serif";
  context.fillText("ToolRoom नमस्ते 😃", 4, 40);
  context.arc(200, 30, 20, 0, 2 * Math.PI);
  context.fill();
  return canvas.toDataURL();
};

/** Reads what any website can read without asking, and makes a code from it. */
export const readBrowser = async (): Promise<{
  reading: Reading;
  code: string;
}> => {
  const browser: MoreNavigator = navigator;
  const drawing = drawHidden();
  const reading: Reading = {
    agent: browser.userAgent,
    languages: browser.languages,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    offset: new Date().getTimezoneOffset(),
    screen: {
      width: screen.width,
      height: screen.height,
      depth: screen.colorDepth,
      ratio: devicePixelRatio,
    },
    window: { width: innerWidth, height: innerHeight },
    cores: browser.hardwareConcurrency,
    memory: browser.deviceMemory,
    touch: browser.maxTouchPoints,
    graphics: readGraphics(),
    fonts: findFonts(),
    drawing: drawing && (await digest(drawing)).slice(0, 12),
    dark: matchMedia("(prefers-color-scheme: dark)").matches,
    lessMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    cookies: browser.cookieEnabled,
    optOut: browser.globalPrivacyControl === true,
    network: browser.connection?.effectiveType,
    referrer: document.referrer,
  };
  const code = (await digest(steadyValues(reading))).slice(0, 12).toUpperCase();
  return { reading, code: code.match(/.{4}/g)!.join("-") };
};
