/** Helpers for Markdown tools that need no library, so pages can use them before the renderer loads. */

/** Turns heading text into an anchor the way GitHub does: "Getting started!" becomes "getting-started". */
export const headingSlug = (
  text: string,
  seen: Map<string, number>,
): string => {
  const base = text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
  let slug = base;
  let count = seen.get(base) ?? 0;
  // A heading may already be called "setup-1", so count on until the anchor is free.
  while (seen.has(slug)) slug = `${base}-${++count}`;
  seen.set(base, count);
  seen.set(slug, seen.get(slug) ?? 0);
  return slug;
};

/** Finds the text of the first top-level heading, or else the first heading, for a page title or a file name. */
export const firstHeading = (markdown: string): string | undefined => {
  let fence = "";
  let found: string | undefined;
  const lines = markdown.split(/\r?\n/);
  for (const [index, line] of lines.entries()) {
    // A # in a code block is a comment, not a heading.
    const mark = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (mark && (!fence || mark.startsWith(fence))) fence = fence ? "" : mark;
    if (fence || mark) continue;
    const match = /^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    const under = /^ {0,3}(=+|-+)\s*$/.exec(lines[index + 1] ?? "");
    const isText = /^ {0,3}[^\s#>|*+-]/.test(line);
    const raw = match?.[2] ?? (under && isText ? line : undefined);
    const text = raw?.replace(/[*_`~[\]]/g, "").trim();
    if (!text) continue;
    if (match ? match[1] === "#" : under?.[1].startsWith("=")) return text;
    found ??= text;
  }
  return found;
};

/** Escapes text for use inside HTML. */
const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Readable styles for a standalone page made from Markdown, light or dark to match the reader's system. */
const DOCUMENT_STYLES = `:root { color-scheme: light dark; }
body { max-width: 46rem; margin: 2rem auto; padding: 0 1rem; font: 16px/1.65 system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", sans-serif; }
h1, h2, h3, h4, h5, h6 { line-height: 1.25; margin: 1.6em 0 0.6em; }
h1, h2 { padding-bottom: 0.3em; border-bottom: 1px solid #8884; }
a { color: #0969da; }
code, pre { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.9em; }
code { background: #8882; padding: 0.15em 0.35em; border-radius: 4px; }
pre { background: #8881; padding: 1em; border-radius: 6px; overflow-x: auto; }
pre code { background: none; padding: 0; }
blockquote { margin: 1em 0; padding: 0 1em; border-left: 4px solid #8886; color: #888; }
table { border-collapse: collapse; display: block; overflow-x: auto; }
th, td { border: 1px solid #8886; padding: 0.4em 0.8em; }
th { background: #8881; }
img { max-width: 100%; }
hr { border: 0; border-top: 1px solid #8886; margin: 2em 0; }
li:has(> input[type="checkbox"]) { list-style: none; }`;

/** Wraps an HTML fragment in a complete page with a title and readable styles. */
export const htmlDocument = (body: string, title = "Document"): string =>
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
${DOCUMENT_STYLES}
</style>
</head>
<body>
${body.trim()}
</body>
</html>
`;

/** Turns a title into a safe file name, such as "Release notes" → "release-notes". */
export const fileNameFor = (
  title: string | undefined,
  fallback: string,
): string =>
  title
    ?.toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || fallback;
