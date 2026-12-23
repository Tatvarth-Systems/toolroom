import { addTo } from "./dom";
import { paginate, REST } from "./paginate";
import { prepareWord, type Prepared } from "./prepare";

/** Pages of a Word document, drawn as elements that can be shown and printed. */
export type WordPages = {
  /** Styles for a shadow root around the pages, which keeps them away from the rest of the site. */
  styles: string;
  pages: HTMLElement[];
  /** Width and height of each page in pixels. */
  sizes: { width: number; height: number }[];
  found: Prepared["found"];
};

/** Changes to the styles of docx-preview. */
const OWN_STYLES = `
:host { color-scheme: light; font: 16px serif; text-align: left; }
.docx-wrapper { background: none; padding: 0; display: block; }
.docx-wrapper > section.docx { box-shadow: none; margin: 0; background: #fff; contain: paint; }
.docx p.${REST}::before { content: none !important; counter-increment: none !important; }
.docx article:has(+ article:not(.notes)) { margin-bottom: 0 !important; }
.docx article.notes { margin-top: 12pt; border-top: 0.5pt solid #999; padding-top: 4pt; counter-reset: note; font-size: 9pt; }
.docx article.notes > li { list-style: none; counter-increment: note; display: flex; gap: 6pt; }
.docx article.notes > li::before { content: counter(note); font-size: 0.75em; }
.docx a[href] { cursor: pointer; }
`;

/** How long docx-preview waits before it places tab stops, plus a little. */
const TABS = 650;

/** Takes everything out that could run, load something or lead somewhere odd. */
const clean = (root: ParentNode): void => {
  for (const element of root.querySelectorAll(
    "script, iframe, object, embed, link, meta, base, form, input, button",
  ))
    element.remove();
  for (const element of root.querySelectorAll("*")) {
    for (const { name } of [...element.attributes])
      if (/^on/i.test(name)) element.removeAttribute(name);
    for (const name of ["src", "href", "xlink:href"]) {
      const address = element.getAttribute(name);
      if (address === null) continue;
      const isFine =
        element.tagName === "A"
          ? /^(?:https?:|mailto:|tel:|#.)/i.test(address)
          : /^data:image\//i.test(address);
      if (!isFine) element.removeAttribute(name);
    }
    if (
      element.tagName === "A" &&
      !element.getAttribute("href")?.startsWith("#")
    ) {
      element.setAttribute("target", "_blank");
      element.setAttribute("rel", "noopener noreferrer");
    }
  }
};

/** Sets lines that are at least so high to that height. docx-preview adds it to the usual one instead. */
const mendLines = (root: ShadowRoot): void => {
  const wrong = /calc\(100% \+ ([\d.]+p[tx])\)/g;
  const right = "max(1.17em, $1)";
  for (const style of root.querySelectorAll("style"))
    style.textContent = (style.textContent ?? "").replace(wrong, right);
  for (const element of root.querySelectorAll<HTMLElement>("[style*='calc(']"))
    element.style.lineHeight = element.style.lineHeight.replace(wrong, right);
};

/** Turns margins into padding while tab stops are placed, since docx-preview counts margins twice. Gives a function that puts them back. */
const holdMargins = (root: ShadowRoot): (() => void) => {
  const held = [...root.querySelectorAll<HTMLElement>("p")]
    .filter((paragraph) => paragraph.querySelector(".docx-tab-stop"))
    .map((paragraph) => {
      const { marginLeft, paddingLeft } = getComputedStyle(paragraph);
      const { style } = paragraph;
      return {
        style,
        old: [style.marginLeft, style.paddingLeft],
        now: parseFloat(marginLeft) + parseFloat(paddingLeft),
      };
    });
  for (const { style, now } of held) {
    style.marginLeft = "0";
    style.paddingLeft = `${now}px`;
  }
  return () => {
    for (const { style, old } of held)
      [style.marginLeft, style.paddingLeft] = old;
  };
};

/** Draws a Word document and spreads it over pages. */
export const drawWord = async (
  file: Blob,
  options: { report?: (pages: number) => void; signal?: AbortSignal } = {},
): Promise<WordPages> => {
  const { parseAsync, renderDocument } = await import("docx-preview");
  const prepared = await prepareWord(file);
  const settings = {
    className: "docx",
    inWrapper: true,
    breakPages: true,
    // The breaks that Word saved were taken out, since other fonts put them in other places.
    ignoreLastRenderedPageBreak: false,
    // Fonts inside a document would need a rule that this site doesn't allow.
    ignoreFonts: true,
    // Places text at tab stops.
    experimental: true,
    useBase64URL: true,
    renderAltChunks: false,
    renderComments: false,
    renderChanges: false,
  };
  const parsed: unknown = await parseAsync(prepared.file, settings);
  options.signal?.throwIfAborted();

  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText =
    "position: fixed; left: -20000px; top: 0; width: 10000px; pointer-events: none;";
  const root = host.attachShadow({ mode: "open" });
  document.body.appendChild(host);
  try {
    const nodes = await renderDocument(parsed, settings);
    const extra = document.createElement("style");
    extra.textContent = `${OWN_STYLES}
.docx p { hyphens: ${prepared.hasHyphens ? "auto" : "manual"} !important; }`;
    addTo(root, [...nodes, extra]);
    clean(root);
    mendLines(root);
    const putBack = holdMargins(root);
    await Promise.allSettled(
      [...root.querySelectorAll("img")]
        .filter((image) => image.src)
        .map((image) => image.decode()),
    );
    await new Promise((resolve) => setTimeout(resolve, TABS));
    putBack();
    options.signal?.throwIfAborted();
    const wrapper = root.querySelector<HTMLElement>(".docx-wrapper");
    if (!wrapper) throw new Error("This document is empty.");
    const pages = await paginate(wrapper, prepared, options);
    const sizes = pages.map((page) => {
      const { width, minHeight } = getComputedStyle(page);
      return {
        width: parseFloat(width),
        // A page without a size of its own is as tall as its text.
        height: parseFloat(minHeight) || page.offsetHeight,
      };
    });
    return {
      styles: [...root.querySelectorAll("style")]
        .map(({ textContent }) => textContent)
        .join("\n"),
      pages,
      sizes,
      found: prepared.found,
    };
  } finally {
    host.remove();
  }
};
