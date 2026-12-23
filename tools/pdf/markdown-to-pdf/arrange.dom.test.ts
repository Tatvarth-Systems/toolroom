import { describe, expect, it } from "vitest";

import { renderMarkdown, sanitizeHtml } from "@/tools/text/_kit/markdown";

import { arrangeDocument, forPreview, PRINT_PREFIX } from "./arrange";
import { markBreaks } from "./logic";

const PICTURE = "data:image/png;base64,AAAA";

/** Runs Markdown through all steps, as the tool does. */
const arrange = (
  markdown: string,
  { hasContents = false, pictures = [] as [string, string][] } = {},
) => {
  const html = sanitizeHtml(
    renderMarkdown(markBreaks(markdown), {
      breaks: false,
      headingIds: true,
      idPrefix: PRINT_PREFIX,
    }),
  );
  const result = arrangeDocument(html, {
    hasContents,
    pictures: new Map(pictures),
  });
  const { body } = new DOMParser().parseFromString(result.html, "text/html");
  return { ...result, body };
};

describe("arrangeDocument", () => {
  it("puts opened pictures in and never points to another place", () => {
    const { body, missing, web } = arrange(
      "![a](img/One.png) ![b](two.png) ![c](https://x.test/3.png)\n\n" +
        '<img src="four.png" srcset="big.png 2x"><video src="film.mp4"></video>' +
        '<p style="background: url(five.png)">x</p>',
      { pictures: [["one.png", PICTURE]] },
    );
    expect(missing).toEqual(["two.png", "four.png"]);
    expect(web).toEqual(["https://x.test/3.png"]);
    expect(body.querySelectorAll("img")).toHaveLength(1);
    expect(body.querySelector("img")!.getAttribute("src")).toBe(PICTURE);
    expect(body.innerHTML).not.toMatch(/srcset|film|url\(/);
    expect(body.querySelector(".no-picture")!.textContent).toBe("b");
  });

  it("keeps links that work in a PDF and drops the others", () => {
    const { body } = arrange(
      "# Big Plan\n\n[up](#big-plan) [gone](#nowhere) [file](docs/a.md) [web](https://x.test/)",
    );
    expect(
      [...body.querySelectorAll("a")].map((link) => link.getAttribute("href")),
    ).toEqual([`#${PRINT_PREFIX}big-plan`, null, null, "https://x.test/"]);
  });

  it("lists headings below the title", () => {
    const { body } = arrange("# Title\n\nHi\n\n## One\n\n### Deep\n\n## Two", {
      hasContents: true,
    });
    expect(body.children[1].className).toBe("contents-list");
    const items = [...body.querySelectorAll(".contents-list li")];
    expect(items.map((item) => [item.textContent, item.className])).toEqual([
      ["One", "depth-0"],
      ["Deep", "depth-1"],
      ["Two", "depth-0"],
    ]);
    const target = items[1].querySelector("a")!.getAttribute("href")!.slice(1);
    expect(body.ownerDocument.getElementById(target)!.textContent).toBe("Deep");
  });

  it("keeps page breaks but no other classes", () => {
    const { body } = arrange(
      'a\n\n\\newpage\n\n<p class="fixed inset-0">b</p>',
    );
    expect(body.querySelectorAll(".page-break")).toHaveLength(1);
    expect(body.innerHTML).not.toContain("fixed");
  });

  it("gives the preview other IDs than the printed copy", () => {
    const { html } = arrange("## One\n\n[one](#one)");
    const view = forPreview(html);
    expect(view).toContain('id="md-view-one"');
    expect(view).toContain('href="#md-view-one"');
    expect(view).not.toContain(PRINT_PREFIX);
  });
});
