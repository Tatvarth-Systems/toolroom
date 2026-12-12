import { describe, expect, it } from "vitest";

import {
  absoluteUrl,
  breadcrumbJsonLd,
  collectionJsonLd,
  faqJsonLd,
  jsonLdGraph,
  pageMetadata,
  serializeJsonLd,
} from "./seo";
import { siteConfig } from "./site-config";

describe("absoluteUrl", () => {
  it("resolves paths against the production domain", () => {
    expect(absoluteUrl("/tools/word-counter")).toBe(
      `${siteConfig.url}/tools/word-counter`,
    );
  });
});

describe("pageMetadata", () => {
  it("sets canonical and suffixed social titles", () => {
    const meta = pageMetadata({
      title: "Word Counter",
      description: "Count words.",
      path: "/tools/word-counter",
    });
    expect(meta.alternates?.canonical).toBe("/tools/word-counter");
    expect(meta.openGraph?.title).toBe(`Word Counter | ${siteConfig.name}`);
    expect(meta.openGraph?.siteName).toBe(siteConfig.name);
  });
});

describe("breadcrumbJsonLd", () => {
  it("numbers crumbs from 1 with absolute URLs", () => {
    const node = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Text", path: "/categories/text" },
    ]);
    expect(node.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${siteConfig.url}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Text",
        item: `${siteConfig.url}/categories/text`,
      },
    ]);
  });
});

describe("faqJsonLd", () => {
  it("returns undefined for no questions", () => {
    expect(faqJsonLd([])).toBeUndefined();
  });

  it("maps questions to Question/Answer nodes", () => {
    expect(faqJsonLd([{ question: "Free?", answer: "Yes." }])).toEqual({
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Free?",
          acceptedAnswer: { "@type": "Answer", text: "Yes." },
        },
      ],
    });
  });
});

describe("serializeJsonLd", () => {
  it("escapes < so a value can't close the script tag", () => {
    const json = serializeJsonLd(
      jsonLdGraph([{ "@type": "Thing", name: "</script><script>alert(1)" }]),
    );
    expect(json).not.toContain("<");
    expect(JSON.parse(json)["@graph"][0].name).toBe(
      "</script><script>alert(1)",
    );
  });

  it("drops undefined nodes from the graph", () => {
    expect(jsonLdGraph([undefined, { "@type": "Thing" }])["@graph"]).toEqual([
      { "@type": "Thing" },
    ]);
  });
});

describe("collectionJsonLd", () => {
  it("lists tools as numbered ItemList entries", () => {
    const node = collectionJsonLd({
      name: "Text tools",
      description: "d",
      path: "/categories/text",
      tools: [
        { slug: "a", name: "A" },
        { slug: "b", name: "B" },
      ] as never,
    });
    expect(node.mainEntity).toMatchObject({
      numberOfItems: 2,
      itemListElement: [
        { position: 1, url: `${siteConfig.url}/tools/a`, name: "A" },
        { position: 2, url: `${siteConfig.url}/tools/b`, name: "B" },
      ],
    });
  });
});

describe("pageMetadata images", () => {
  it("uses the site-wide share image by default, for Open Graph and Twitter", () => {
    const meta = pageMetadata({ title: "T", description: "D", path: "/x" });
    expect(meta.openGraph?.images).toEqual([
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `T | ${siteConfig.name}`,
      },
    ]);
    expect(meta.twitter?.images).toEqual(meta.openGraph?.images);
  });
});
