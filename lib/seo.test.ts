import { describe, expect, it } from "vitest";

import {
  getAllGroups,
  getAllTools,
  getAudience,
  getCategory,
  getTool,
} from "@/catalog";

import {
  absoluteUrl,
  audienceMetadata,
  breadcrumbJsonLd,
  categoryMetadata,
  collectionId,
  collectionJsonLd,
  faqJsonLd,
  groupMetadata,
  jsonLdGraph,
  organizationJsonLd,
  pageMetadata,
  serializeJsonLd,
  toolJsonLd,
  toolMetadata,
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

describe("faqJsonLd markup", () => {
  it("publishes plain words, without backticks or link syntax", () => {
    const node = faqJsonLd([
      { question: "Q?", answer: "Use `x` or [this](/tools/word-counter)." },
    ]);
    expect(JSON.stringify(node)).toContain("Use x or this.");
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
        url: "/og/home.png",
        width: 1200,
        height: 630,
        alt: `T | ${siteConfig.name}`,
      },
    ]);
    expect(meta.twitter?.images).toEqual(meta.openGraph?.images);
  });
});

describe("collection metadata helpers", () => {
  it("give categories, groups and roles their own canonical URL and share image", () => {
    const category = getCategory("text");
    const audience = getAudience("writers");
    const pair = getAllGroups()[0];
    if (!category || !audience || !pair) throw new Error("fixture missing");

    const categoryMeta = categoryMetadata(category);
    expect(categoryMeta.alternates?.canonical).toBe("/categories/text");
    expect(JSON.stringify(categoryMeta.openGraph)).toContain(
      "/og/categories/text.png",
    );

    const groupPath = `/categories/${pair.category.slug}/${pair.group.slug}`;
    const groupMeta = groupMetadata(pair.category, pair.group);
    expect(groupMeta.alternates?.canonical).toBe(groupPath);
    expect(groupMeta.title).toBe(pair.group.title);
    expect(JSON.stringify(groupMeta.openGraph)).toContain(
      `/og${groupPath}.png`,
    );

    expect(audienceMetadata(audience).alternates?.canonical).toBe(
      "/for/writers",
    );
  });
});

describe("organizationJsonLd", () => {
  it("includes contact details and company profiles", () => {
    const node = organizationJsonLd();
    expect(node.email).toBe(siteConfig.contactEmail);
    expect(node.sameAs).toEqual(Object.values(siteConfig.social));
    expect(node.contactPoint).toMatchObject({ email: siteConfig.contactEmail });
  });
});

describe("toolJsonLd", () => {
  it("points each tool at the collection page of its group", () => {
    for (const tool of getAllTools()) {
      const groupPath = `/categories/${tool.category}/${tool.group}`;
      expect(toolJsonLd(tool).isPartOf).toEqual({
        "@id": collectionId(groupPath),
      });
      expect(
        collectionJsonLd({
          name: "",
          description: "",
          path: groupPath,
          tools: [],
        })["@id"],
      ).toBe(collectionId(groupPath));
    }
  });
});

describe("tools made for one country", () => {
  it("share with that country's locale, and others with the site's", () => {
    expect(toolMetadata(getTool("uk-vat-calculator")!).openGraph).toMatchObject(
      { locale: "en_GB" },
    );
    expect(toolMetadata(getTool("gst-calculator")!).openGraph).toMatchObject({
      locale: siteConfig.locale,
    });
  });

  it("are filed under a country, except those for the whole European Union", () => {
    for (const tool of getAllTools()) {
      if (tool.group === "tax-by-country")
        expect(tool.country, tool.slug).toBeDefined();
      if (tool.country)
        expect(
          tool.group === "tax-by-country" || tool.category === "country-tools",
          tool.slug,
        ).toBe(true);
    }
  });
});
