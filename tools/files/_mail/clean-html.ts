/**
 * Makes the text of an email safe to show. DOMPurify needs a browser, so load this module only
 * through a dynamic import, never from the server.
 */
import DOMPurify from "dompurify";

import { cleanCss, escapeHtml, isMisleading } from "./html";

export type CleanMail = {
  /** A whole page for the frame. */
  page: string;
  /** Pictures on the internet that aren't loaded. */
  blocked: number;
  /** Links that show another site than the one they lead to. */
  misleading: { text: string; address: string }[];
};

/**
 * The page of the frame forbids everything but its own styles and pictures. Even if cleaning
 * missed something, nothing could run or be loaded.
 */
const HEAD = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><style>
html{background:#fff;color:#111;color-scheme:light}
body{margin:16px;font:14px/1.5 system-ui,sans-serif;overflow-wrap:break-word}
img{max-width:100%}
#mail-head{display:none}
@media print{#mail-head{display:block!important;border-bottom:1px solid #999;margin-bottom:16px;padding-bottom:8px;font:12px/1.5 system-ui,sans-serif;color:#111}}
</style>`;

/** Attributes that load a picture. */
const PICTURES = ["src", "background", "poster"];

/** Cleans the text of an email. Pictures of the email itself are found by their name. */
export const cleanMail = (
  html: string,
  pictures: ReadonlyMap<string, string>,
  head: readonly (readonly [label: string, value: string])[],
): CleanMail => {
  let blocked = 0;
  const misleading: CleanMail["misleading"] = [];
  /** Counts something that would have been loaded. */
  const block = () => {
    blocked += 1;
  };
  /** Finds a picture of the email. The name may be written like an address. */
  const find = (id: string) => {
    const name = id.trim();
    if (pictures.has(name)) return pictures.get(name);
    try {
      return pictures.get(decodeURIComponent(name));
    } catch {
      return undefined;
    }
  };

  // An instance of its own, so that these rules don't reach other tools.
  const purify = DOMPurify(window);
  purify.addHook("uponSanitizeElement", (node, { tagName }) => {
    if (tagName === "style" && node.textContent)
      node.textContent = cleanCss(node.textContent, block, find);
  });
  purify.addHook("afterSanitizeAttributes", (node) => {
    for (const name of PICTURES) {
      const address = node.getAttribute(name)?.trim();
      if (address === undefined) continue;
      if (/^data:image\//i.test(address)) continue;
      const own = /^cid:/i.test(address) ? find(address.slice(4)) : undefined;
      if (own) {
        node.setAttribute(name, own);
        continue;
      }
      node.removeAttribute(name);
      if (/^(https?:)?\/\//i.test(address)) block();
    }
    node.removeAttribute("srcset");
    const style = node.getAttribute("style");
    if (style) node.setAttribute("style", cleanCss(style, block, find));
    if (node.nodeName !== "A" && node.nodeName !== "AREA") return;
    const address = node.getAttribute("href")?.trim() ?? "";
    if (address.startsWith("#")) return;
    if (!/^(https?|mailto|tel):/i.test(address)) {
      node.removeAttribute("href");
      return;
    }
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer nofollow");
    // Shows where a link leads when the pointer rests on it.
    node.setAttribute("title", address);
    const text = node.textContent?.trim() ?? "";
    if (isMisleading(text, address)) misleading.push({ text, address });
  });
  const clean = purify.sanitize(html, {
    WHOLE_DOCUMENT: true,
    USE_PROFILES: { html: true },
    ADD_ATTR: ["background"],
    // Forms ask for passwords, and media would be loaded.
    FORBID_TAGS: [
      "form",
      "input",
      "button",
      "select",
      "textarea",
      "audio",
      "video",
      "source",
      "track",
      "dialog",
    ],
    FORBID_ATTR: ["autofocus", "popover", "popovertarget"],
    ALLOW_DATA_ATTR: false,
  });
  const top = `<div id="mail-head">${head
    .map(
      ([label, value]) =>
        `<div><b>${escapeHtml(label)}:</b> ${escapeHtml(value)}</div>`,
    )
    .join("")}</div>`;
  return {
    page: `<!doctype html>${clean
      .replace(/<head>/i, () => `<head>${HEAD}`)
      .replace(/<body[^>]*>/i, (tag) => `${tag}${top}`)}`,
    blocked,
    misleading,
  };
};
