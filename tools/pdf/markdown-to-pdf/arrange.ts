import { pictureKey } from "./logic";

/** Goes before every ID of the printed copy. */
export const PRINT_PREFIX = "md-page-";

/** Goes before every ID of the preview, since both copies are on the page at once. */
export const VIEW_PREFIX = "md-view-";

export type Arranged = {
  html: string;
  /** Pictures beside the Markdown file that weren't opened with it. */
  missing: string[];
  /** Pictures on other sites, which this page never loads. */
  web: string[];
};

/** Lists the headings below the title with links to them. */
const makeContents = (document: Document, title: Element | null) => {
  const headings = [...document.body.querySelectorAll("h1, h2, h3")].filter(
    (heading) => heading !== title && heading.textContent?.trim(),
  );
  if (headings.length < 2) return undefined;
  const top = Math.min(...headings.map(({ tagName }) => Number(tagName[1])));
  const contents = document.createElement("nav");
  contents.className = "contents-list";
  const label = document.createElement("p");
  label.textContent = "Contents";
  const list = document.createElement("ul");
  headings.forEach((heading, index) => {
    heading.id ||= `${PRINT_PREFIX}part-${index + 1}`;
    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent!.trim();
    const item = document.createElement("li");
    item.className = `depth-${Number(heading.tagName[1]) - top}`;
    item.appendChild(link);
    list.appendChild(item);
  });
  contents.appendChild(label);
  contents.appendChild(list);
  return contents;
};

/** Makes cleaned HTML ready for paper: opened pictures go in, nothing is loaded from elsewhere, and links work inside the PDF. */
export const arrangeDocument = (
  html: string,
  {
    pictures,
    hasContents,
  }: {
    /** Data addresses by the name of the file, see `pictureKey`. */
    pictures: ReadonlyMap<string, string>;
    hasContents: boolean;
  },
): Arranged => {
  // This document is never shown, so nothing in it loads.
  const document = new DOMParser().parseFromString(html, "text/html");
  const { body } = document;
  const missing = new Set<string>();
  const web = new Set<string>();

  for (const media of body.querySelectorAll("audio, video, source, track"))
    media.remove();
  for (const element of body.querySelectorAll("*")) {
    if (element.className !== "page-break") element.removeAttribute("class");
    if (/url\s*\(|position/i.test(element.getAttribute("style") ?? ""))
      element.removeAttribute("style");
    for (const attribute of ["srcset", "background", "loading"])
      element.removeAttribute(attribute);
    if (element.tagName !== "IMG") element.removeAttribute("src");
    if (element.id && !element.id.startsWith(PRINT_PREFIX))
      element.id = PRINT_PREFIX + element.id;
  }

  for (const image of body.querySelectorAll("img")) {
    const address = image.getAttribute("src") ?? "";
    if (/^data:image\//i.test(address)) continue;
    const isWeb = /^(?:https?:)?\/\//i.test(address);
    const opened = pictures.get(pictureKey(address));
    if (opened) {
      image.setAttribute("src", opened);
      continue;
    }
    if (address) (isWeb ? web : missing).add(address);
    const note = document.createElement("span");
    note.className = "no-picture";
    note.textContent = image.alt || "Picture";
    image.replaceWith(note);
  }

  for (const link of body.querySelectorAll("a[href]")) {
    const address = link.getAttribute("href")!;
    if (/^(?:https?:|mailto:|tel:)/i.test(address)) continue;
    let target: string | undefined;
    if (address.startsWith("#"))
      try {
        const wanted = PRINT_PREFIX + decodeURIComponent(address.slice(1));
        target = [wanted, wanted.toLowerCase()].find((id) =>
          document.getElementById(id),
        );
      } catch {
        // A damaged address leads nowhere.
      }
    // A link to a file next to the Markdown would lead to this site in the PDF.
    if (target) link.setAttribute("href", `#${target}`);
    else link.removeAttribute("href");
  }

  if (hasContents) {
    const first = body.firstElementChild;
    const title = first?.tagName === "H1" ? first : null;
    const contents = makeContents(document, title);
    if (contents && title) title.insertAdjacentElement("afterend", contents);
    else if (contents) body.insertAdjacentElement("afterbegin", contents);
  }
  return { html: body.innerHTML, missing: [...missing], web: [...web] };
};

/** Gives the preview IDs of its own. */
export const forPreview = (html: string): string =>
  html
    .replaceAll(` id="${PRINT_PREFIX}`, ` id="${VIEW_PREFIX}`)
    .replaceAll(` href="#${PRINT_PREFIX}`, ` href="#${VIEW_PREFIX}`);
