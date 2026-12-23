/** Turns SVG markup into an address that works in CSS and in an image, kept shorter than Base64. */
export const svgUrl = (svg: string): string =>
  `data:image/svg+xml,${svg
    .replace(/\s*\n\s*/g, "")
    .replaceAll('"', "'")
    .replace(/[%#<>{}]/g, (sign) => encodeURIComponent(sign))}`;

/** Turns an SVG that somebody else wrote into an address, without changing a single character. */
export const exactSvgUrl = (svg: string): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** Loads SVG markup as an image. Scripts inside never run there. */
export const loadSvg = (
  svg: string,
  toUrl: (svg: string) => string = svgUrl,
): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("This SVG couldn't be drawn."));
    image.src = toUrl(svg);
  });
