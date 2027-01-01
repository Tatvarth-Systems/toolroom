export type SvgSize = { width: number; height: number };

// Everything that may stand before the first tag, then the <svg> tag with its attributes.
const ROOT =
  /^\uFEFF?(?:\s|<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>[]*(?:\[[\s\S]*?\]\s*)?>)*<svg(?=[\s>/])((?:[^>"']|"[^"]*"|'[^']*')*)>/i;

const UNITS: Record<string, number> = {
  "": 1,
  px: 1,
  in: 96,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  q: 96 / 101.6,
  pt: 96 / 72,
  pc: 16,
};

/** What browsers use when an SVG says nothing about its size. */
const FALLBACK: SvgSize = { width: 300, height: 150 };

/** Finds the attributes of the outer tag, and where they are in the text. */
const rootOf = (
  svg: string,
): { attributes: string; start: number; end: number } | undefined => {
  const match = ROOT.exec(svg);
  if (!match) return undefined;
  const end = match[0].length - 1;
  return { attributes: match[1], start: end - match[1].length, end };
};

/** Matches one attribute with its value. */
const attribute = (name: string): RegExp =>
  new RegExp(String.raw`\s${name}\s*=\s*(?:"([^"]*)"|'([^']*)')`);

/** Reads an attribute from the inside of a tag. */
const read = (attributes: string, name: string): string | undefined => {
  const match = attribute(name).exec(attributes);
  return match ? (match[1] ?? match[2]) : undefined;
};

/** Reads a length in pixels. Percentages and font-based units have no fixed size. */
export const readLength = (text = ""): number | undefined => {
  const match = /^\s*\+?(\d*\.?\d+(?:e[+-]?\d+)?)([a-z]*)\s*$/i.exec(text);
  const unit = match && UNITS[match[2].toLowerCase()];
  const value = match && unit ? Number(match[1]) * unit : 0;
  return value > 0 && Number.isFinite(value) ? value : undefined;
};

/** Returns the size at which browsers show an SVG file, or nothing when the text isn't one. */
export const svgSize = (svg: string): SvgSize | undefined => {
  const root = rootOf(svg);
  if (!root) return undefined;
  const width = readLength(read(root.attributes, "width"));
  const height = readLength(read(root.attributes, "height"));
  if (width && height) return { width, height };
  const box = (read(root.attributes, "viewBox") ?? "")
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const ratio = box.length === 4 && box[2] > 0 && box[3] > 0 && box[2] / box[3];
  if (!ratio)
    return {
      width: width ?? FALLBACK.width,
      height: height ?? FALLBACK.height,
    };
  if (width) return { width, height: width / ratio };
  if (height) return { width: height * ratio, height };
  return { width: box[2], height: box[3] };
};

/** Adds the namespaces that a file needs but code copied from a web page often lacks. */
export const withNamespaces = (svg: string): string => {
  const root = rootOf(svg);
  if (!root) return svg;
  const missing = [
    !attribute("xmlns").test(root.attributes) &&
      ' xmlns="http://www.w3.org/2000/svg"',
    /\sxlink:/.test(svg) &&
      !attribute("xmlns:xlink").test(root.attributes) &&
      ' xmlns:xlink="http://www.w3.org/1999/xlink"',
  ].filter(Boolean);
  return svg.slice(0, root.start) + missing.join("") + svg.slice(root.start);
};

/** Gives an SVG another size without cropping it. */
export const resizeSvg = (svg: string, { width, height }: SvgSize): string => {
  const complete = withNamespaces(svg);
  const root = rootOf(complete);
  const size = svgSize(complete);
  if (!root || !size) return svg;
  const others = root.attributes
    .replace(attribute("width"), "")
    .replace(attribute("height"), "");
  // Without a viewBox, a new size would only change the frame and not the drawing.
  const box = attribute("viewBox").test(others)
    ? ""
    : ` viewBox="0 0 ${size.width} ${size.height}"`;
  return `${complete.slice(0, root.start)} width="${width}" height="${height}"${box}${others}${complete.slice(root.end)}`;
};
