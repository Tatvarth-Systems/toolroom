export type InlineSegment =
  | { type: "text"; text: string }
  | { type: "code"; text: string }
  | { type: "link"; text: string; href: string };

// `code`, or [label](/path). Only site-relative links are recognised, so copy can't point elsewhere by accident.
const MARKUP = /`([^`]+)`|\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/** Splits plain copy into text, `code` and [label](/path) link segments. */
export const parseInline = (text: string): InlineSegment[] => {
  const segments: InlineSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(MARKUP)) {
    if (match.index > last) {
      segments.push({ type: "text", text: text.slice(last, match.index) });
    }
    segments.push(
      match[1] !== undefined
        ? { type: "code", text: match[1] }
        : { type: "link", text: match[2], href: match[3] },
    );
    last = match.index + match[0].length;
  }
  if (last < text.length)
    segments.push({ type: "text", text: text.slice(last) });
  return segments;
};

/** Removes inline markup, leaving the words a reader sees; used for structured data. */
export const stripInline = (text: string): string =>
  parseInline(text)
    .map((segment) => segment.text)
    .join("");

/** Returns the site paths a piece of copy links to. */
export const inlineLinks = (text: string): string[] =>
  parseInline(text).flatMap((segment) =>
    segment.type === "link" ? [segment.href] : [],
  );
