/** Sizes inside favicon.ico. */
export const ICO_SIZES = [16, 32, 48] as const;

/** Tags for the head of every page. */
export const HEAD_TAGS = `<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;

/** Writes the file that tells phones the name, colors and icons of a site. */
export const webManifest = (name: string, color: string): string =>
  `${JSON.stringify(
    {
      name,
      short_name: name,
      icons: [192, 512].map((size) => ({
        src: `/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
      theme_color: color,
      background_color: color,
      display: "browser",
    },
    null,
    2,
  )}\n`;

/** Splits text into characters as people see them. */
const characters = (text: string): string[] =>
  [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)]
    .map(({ segment }) => segment)
    .filter((character) => character.trim());

/** Returns up to three letters, since more can't be read in a browser tab. */
export const iconLetters = (text: string): string =>
  characters(text).slice(0, 3).join("");

/** Returns the last emoji typed, so that a new one replaces the old. */
export const lastEmoji = (text: string): string | undefined =>
  characters(text).findLast((character) =>
    /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3/u.test(character),
  );
