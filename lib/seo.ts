import type { Metadata } from "next";

import { getCategory } from "@/catalog";
import type { FaqItem, ToolMeta } from "@/catalog/types";
import { siteConfig } from "@/lib/site-config";

export type JsonLdObject = Record<string, unknown>;
export type Crumb = { name: string; path: string };

/** Turns a site-relative path into an absolute URL on the production domain. */
export const absoluteUrl = (path = "/"): string =>
  new URL(path, siteConfig.url).toString();

/** Builds page metadata with canonical URL, Open Graph and Twitter fields filled in consistently. */
export const pageMetadata = ({
  title,
  description,
  path,
  keywords,
  image = "/opengraph-image",
}: {
  title: string;
  description: string;
  path: string;
  keywords?: readonly string[];
  /** Share image path; defaults to the site-wide image from app/opengraph-image.tsx. */
  image?: string;
}): Metadata => {
  // Open Graph and Twitter don't use the layout's title template, so add the suffix here.
  const socialTitle = `${title} | ${siteConfig.name}`;
  const images = [{ url: image, width: 1200, height: 630, alt: socialTitle }];
  return {
    title,
    description,
    keywords: keywords && [...keywords],
    alternates: { canonical: path },
    // Child segments replace (not merge) the parent's openGraph, so repeat the site-wide fields.
    openGraph: {
      title: socialTitle,
      description,
      url: path,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images,
    },
  };
};

/** Builds a tool page's metadata from its catalog entry. */
export const toolMetadata = (tool: ToolMeta): Metadata =>
  pageMetadata({
    title: tool.seoTitle ?? tool.name,
    description: tool.description,
    path: `/tools/${tool.slug}`,
    keywords: tool.keywords,
    image: `/tools/${tool.slug}/opengraph-image`,
  });

/** Returns the Organization node for Tatvarth Systems, referenced as publisher everywhere. */
export const organizationJsonLd = (): JsonLdObject => ({
  "@type": "Organization",
  "@id": `${siteConfig.companyUrl}/#organization`,
  name: siteConfig.legalName,
  url: siteConfig.companyUrl,
});

/** Returns the WebSite node for ToolRoom, used on the home page. */
export const websiteJsonLd = (): JsonLdObject => ({
  "@type": "WebSite",
  "@id": `${siteConfig.url}/#website`,
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  inLanguage: "en",
  publisher: { "@id": `${siteConfig.companyUrl}/#organization` },
});

/** Returns a CollectionPage node listing tools, for category, audience and directory pages. */
export const collectionJsonLd = ({
  name,
  description,
  path,
  tools,
}: {
  name: string;
  description: string;
  path: string;
  tools: readonly ToolMeta[];
}): JsonLdObject => ({
  "@type": "CollectionPage",
  name,
  description,
  url: absoluteUrl(path),
  isPartOf: { "@id": `${siteConfig.url}/#website` },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: tools.length,
    itemListElement: tools.map((tool, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/tools/${tool.slug}`),
      name: tool.name,
    })),
  },
});

/** Returns a BreadcrumbList node for the given trail (home first). */
export const breadcrumbJsonLd = (crumbs: readonly Crumb[]): JsonLdObject => ({
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((crumb, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: crumb.name,
    item: absoluteUrl(crumb.path),
  })),
});

/** Returns an FAQPage node, or undefined when there are no questions. */
export const faqJsonLd = (faq: readonly FaqItem[]): JsonLdObject | undefined =>
  faq.length > 0
    ? {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }
    : undefined;

/** Returns a WebApplication node describing a free, browser-based tool. */
export const toolJsonLd = (tool: ToolMeta): JsonLdObject => ({
  "@type": "WebApplication",
  "@id": `${absoluteUrl(`/tools/${tool.slug}`)}#app`,
  name: tool.name,
  description: tool.description,
  url: absoluteUrl(`/tools/${tool.slug}`),
  applicationCategory:
    tool.category === "developer"
      ? "DeveloperApplication"
      : "UtilitiesApplication",
  applicationSubCategory: getCategory(tool.category)?.shortName,
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript. Works in any modern browser.",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  keywords: tool.keywords.join(", "),
  datePublished: tool.addedAt,
  dateModified: tool.updatedAt,
  publisher: { "@id": `${siteConfig.companyUrl}/#organization` },
});

/** Wraps nodes in one schema.org @graph document, dropping empty entries. */
export const jsonLdGraph = (
  nodes: readonly (JsonLdObject | undefined)[],
): JsonLdObject => ({
  "@context": "https://schema.org",
  "@graph": nodes.filter(Boolean),
});

/** Serializes JSON-LD for a <script> tag, escaping `<` so content can't close the tag early. */
export const serializeJsonLd = (data: JsonLdObject): string =>
  JSON.stringify(data).replace(/</g, "\\u003c");
