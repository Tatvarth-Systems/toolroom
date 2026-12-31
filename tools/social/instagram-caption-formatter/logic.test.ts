import { describe, expect, it } from "vitest";

import { formatCaption, pullTags } from "./logic";

describe("formatCaption", () => {
  it("fills empty lines and takes out spaces at the end of lines", () => {
    expect(
      formatCaption("One  \n\nTwo ", { spacer: "invisible", moveTags: false }),
    ).toBe("One\n\u2800\nTwo");
    expect(
      formatCaption("One\n\nTwo", { spacer: "dot", moveTags: false }),
    ).toBe("One\n.\nTwo");
  });

  it("gives the same result when it runs again", () => {
    const options = { spacer: "invisible", moveTags: true } as const;
    const once = formatCaption("Hi #a there\n\n#b #A", options);
    expect(formatCaption(once, options)).toBe(once);
  });

  it("moves hashtags to the end without repeats", () => {
    expect(
      formatCaption("Fresh #bread today #Bread #cake", {
        spacer: "none",
        moveTags: true,
      }),
    ).toBe("Fresh bread today\n\n#bread #cake");
  });

  it("handles empty text", () => {
    expect(formatCaption("", { spacer: "dot", moveTags: true })).toBe("");
  });
});

describe("pullTags", () => {
  it("leaves the word when a tag ends a sentence", () => {
    expect(pullTags("We bake fresh #sourdough.").rest).toBe(
      "We bake fresh sourdough.",
    );
    expect(pullTags("We love #Pune!").rest).toBe("We love Pune!");
    expect(pullTags("Great day! #sun #fun").rest.trim()).toBe("Great day!");
  });

  it("keeps links whole", () => {
    expect(pullTags("https://a.example/#x #y").rest.trim()).toBe(
      "https://a.example/#x",
    );
  });
});
