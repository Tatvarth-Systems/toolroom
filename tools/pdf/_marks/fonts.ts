/** Fonts that text can be written in. The first three are as wide as Arial, Times New Roman and Courier New. */
export const FONTS = [
  { value: "sans", label: "Sans (like Arial)" },
  { value: "serif", label: "Serif (like Times)" },
  { value: "mono", label: "Typewriter" },
] as const;

/** Fonts that look like handwriting, for signatures. */
export const SCRIPTS = [
  { value: "allura", label: "Flowing" },
  { value: "herr", label: "Bold strokes" },
  { value: "caveat", label: "Casual" },
  { value: "kalam", label: "Plain" },
] as const;

/** Heavy, narrow letters for large texts on pictures. */
export const HEADLINE = { value: "anton", label: "Headline" } as const;

export type FontName =
  | (typeof FONTS)[number]["value"]
  | (typeof SCRIPTS)[number]["value"]
  | (typeof HEADLINE)["value"];

/** What picks one font file. */
export type Face = { font: FontName; bold?: boolean; italic?: boolean };

/** Name of a font file, such as "sans-bold". */
export type FaceKey = string;

/** Names the file that a face is in. Handwriting and headlines come in one weight only. */
export const faceKey = ({ font, bold, italic }: Face): FaceKey =>
  font === HEADLINE.value || SCRIPTS.some(({ value }) => value === font)
    ? font
    : `${font}-${bold ? (italic ? "bold-italic" : "bold") : italic ? "italic" : "regular"}`;

/** Addresses of the font files. Each is written out, because that is how the bundler finds them. */
const FILES: Readonly<Record<FaceKey, () => URL>> = {
  "sans-regular": () => new URL("./fonts/arimo-regular.ttf", import.meta.url),
  "sans-bold": () => new URL("./fonts/arimo-bold.ttf", import.meta.url),
  "sans-italic": () => new URL("./fonts/arimo-italic.ttf", import.meta.url),
  "sans-bold-italic": () =>
    new URL("./fonts/arimo-bold-italic.ttf", import.meta.url),
  "serif-regular": () => new URL("./fonts/tinos-regular.ttf", import.meta.url),
  "serif-bold": () => new URL("./fonts/tinos-bold.ttf", import.meta.url),
  "serif-italic": () => new URL("./fonts/tinos-italic.ttf", import.meta.url),
  "serif-bold-italic": () =>
    new URL("./fonts/tinos-bold-italic.ttf", import.meta.url),
  "mono-regular": () => new URL("./fonts/cousine-regular.ttf", import.meta.url),
  "mono-bold": () => new URL("./fonts/cousine-bold.ttf", import.meta.url),
  "mono-italic": () => new URL("./fonts/cousine-italic.ttf", import.meta.url),
  "mono-bold-italic": () =>
    new URL("./fonts/cousine-bold-italic.ttf", import.meta.url),
  anton: () => new URL("./fonts/anton.ttf", import.meta.url),
  allura: () => new URL("./fonts/allura.ttf", import.meta.url),
  herr: () => new URL("./fonts/herr-von-muellerhoff.ttf", import.meta.url),
  caveat: () => new URL("./fonts/caveat.ttf", import.meta.url),
  kalam: () => new URL("./fonts/kalam.ttf", import.meta.url),
};

/** Gives the address of a font file. */
export const faceUrl = (key: FaceKey): URL => FILES[key]();

const loaded = new Map<FaceKey, Promise<ArrayBuffer>>();

/** Loads a font file from this site, once. */
export const loadFace = (key: FaceKey): Promise<ArrayBuffer> => {
  let file = loaded.get(key);
  if (!file) {
    file = fetch(faceUrl(key)).then((response) => {
      if (!response.ok) throw new Error("A font couldn't be loaded.");
      return response.arrayBuffer();
    });
    file.catch(() => loaded.delete(key));
    loaded.set(key, file);
  }
  return file;
};

/** What stands in for letters that a font lacks. */
const FALLBACK: Readonly<Record<FontName, string>> = {
  sans: "system-ui, sans-serif",
  serif: "serif",
  mono: "monospace",
  anton: "Impact, sans-serif",
  allura: "cursive",
  herr: "cursive",
  caveat: "cursive",
  kalam: "cursive",
};

/** Gives the CSS font family of a font, with what fills in for missing letters. */
export const cssFamily = (font: FontName): string =>
  `"Mark ${font}", ${FALLBACK[font]}`;

/** Writes a face and size the way canvases want them. */
export const cssFont = (face: Face, pixels: number): string =>
  `${face.italic ? "italic" : "normal"} ${face.bold ? 700 : 400} ${pixels}px ${cssFamily(face.font)}`;

/** The fonts of a page or a worker. */
const fontSet = (): FontFaceSet | undefined =>
  typeof document === "undefined"
    ? (globalThis as unknown as { fonts?: FontFaceSet }).fonts
    : document.fonts;

const ready = new Map<FaceKey, Promise<void>>();

/** Makes a face usable for CSS and canvases. */
export const installFace = (face: Face): Promise<void> => {
  const key = faceKey(face);
  let done = ready.get(key);
  if (!done) {
    done = loadFace(key).then(async (bytes) => {
      const added = new FontFace(`Mark ${face.font}`, bytes.slice(0), {
        weight: face.bold ? "700" : "400",
        style: face.italic ? "italic" : "normal",
      });
      fontSet()?.add(added);
      await added.load();
    });
    done.catch(() => ready.delete(key));
    ready.set(key, done);
  }
  return done;
};
