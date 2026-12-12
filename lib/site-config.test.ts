import { describe, expect, it } from "vitest";

import { companyLink, contactMailto, siteConfig } from "./site-config";

describe("companyLink", () => {
  it("tags the company homepage with UTM params", () => {
    const url = new URL(companyLink("footer"));
    expect(url.origin).toBe(siteConfig.companyUrl);
    expect(url.pathname).toBe("/");
    expect(url.searchParams.get("utm_source")).toBe("toolroom");
    expect(url.searchParams.get("utm_medium")).toBe("referral");
    expect(url.searchParams.get("utm_content")).toBe("footer");
  });

  it("keeps a custom path", () => {
    expect(new URL(companyLink("about", "/services")).pathname).toBe(
      "/services",
    );
  });
});

describe("contactMailto", () => {
  it("encodes the subject", () => {
    expect(contactMailto("Tool request: A & B")).toBe(
      `mailto:${siteConfig.contactEmail}?subject=Tool%20request%3A%20A%20%26%20B`,
    );
  });
});
