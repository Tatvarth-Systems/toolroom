import { describe, expect, it } from "vitest";

import { markBreaks, pictureKey, splitFrontMatter } from "./logic";

const BREAK = '<div class="page-break"></div>';

describe("splitFrontMatter", () => {
  it("takes notes off the top and reads the title", () => {
    expect(
      splitFrontMatter('---\nlayout: post\ntitle: "My plan"\n---\n# Text\n'),
    ).toEqual({ body: "# Text\n", title: "My plan" });
  });

  it("reads files from Windows", () => {
    expect(splitFrontMatter("---\r\ntitle: Plan\r\n---\r\nText")).toEqual({
      body: "Text",
      title: "Plan",
    });
  });

  it("leaves text between two lines alone", () => {
    const text = "---\nJust some words\n---\nMore";
    expect(splitFrontMatter(text)).toEqual({ body: text });
    expect(splitFrontMatter("# Title\n\n---\na: b\n---").title).toBe(undefined);
  });
});

describe("markBreaks", () => {
  it.each([
    "<!-- pagebreak -->",
    "<!--page-break-->",
    "\\newpage",
    "  \\pagebreak  ",
    '<div style="page-break-after: always;"></div>',
    '<div style="break-before: page"></div>',
  ])("knows %s", (line) => {
    expect(markBreaks(`a\n${line}\nb`)).toBe(`a\n\n${BREAK}\n\nb`);
  });

  it("leaves code blocks and sentences alone", () => {
    const text =
      "Write \\newpage here\n\n```md\n\\newpage\n~~~\n<!-- pagebreak -->\n```";
    expect(markBreaks(text)).toBe(text);
  });

  it("goes on after a longer fence", () => {
    expect(markBreaks("````\n```\n\\newpage\n````\n\\newpage")).toBe(
      `\`\`\`\`\n\`\`\`\n\\newpage\n\`\`\`\`\n\n${BREAK}\n`,
    );
  });
});

describe("pictureKey", () => {
  it("compares only the name of the file", () => {
    expect(pictureKey("../img/My%20Photo.PNG?raw=1")).toBe("my photo.png");
    expect(pictureKey("C:\\img\\a.png")).toBe("a.png");
    expect(pictureKey("100%.png")).toBe("100%.png");
  });
});
