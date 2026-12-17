import { describe, expect, it } from "vitest";

import { metadata } from "./page";

describe("home page metadata", () => {
  it("points the canonical at the site root", () => {
    expect(metadata.alternates?.canonical).toBe("/");
  });
});
