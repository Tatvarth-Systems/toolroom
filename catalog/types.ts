import type { LucideIcon } from "lucide-react";

import type { AudienceSlug } from "./audiences";
import type { CategorySlug, GroupSlug } from "./categories";
import type { Tone } from "./tones";

export type { AudienceSlug, CategorySlug, GroupSlug, Tone };

/** A question and plain-text answer; rendered on the page and emitted as FAQPage JSON-LD. */
export type FaqItem = { question: string; answer: string };

/**
 * A sub-group inside a category, e.g. Developer → Encoders and decoders.
 * Drives /categories/<category>/<group>, which is indexed, so the SEO copy is required.
 */
export type CategoryGroup = {
  slug: string;
  /** Sidebar label and section heading, e.g. "Encoders and decoders". */
  name: string;
  /** Page H1 and <title>, e.g. "Free online encoders and decoders". Under 50 characters. */
  title: string;
  /** Meta description and section blurb, 50–160 characters. */
  description: string;
  /** SEO intro paragraphs shown at the top of the group page. */
  intro: readonly string[];
  faq?: readonly FaqItem[];
};

/** A "what it does" grouping, e.g. Text or Image. Drives /categories/<slug>. */
export type Category = {
  slug: string;
  /** Nav label and card heading, e.g. "Text tools". */
  name: string;
  /** Page H1 and <title>, e.g. "Free text tools". */
  title: string;
  /** Compact label for chips and breadcrumbs, e.g. "Text". */
  shortName: string;
  /** Meta description and card blurb, about 120–160 characters. */
  description: string;
  /** SEO intro paragraphs shown at the top of the category page. */
  intro: readonly string[];
  icon: LucideIcon;
  tone: Tone;
  /** Sub-groups in display order. Every tool belongs to exactly one. Slugs are URLs: never rename one. */
  groups: readonly CategoryGroup[];
  faq?: readonly FaqItem[];
};

/** A "who it's for" grouping, e.g. Developers or Students. Drives /for/<slug>. */
export type Audience = {
  slug: string;
  /** Plural noun used in chips, e.g. "Developers". */
  name: string;
  /** Page heading, e.g. "Free tools for developers". */
  title: string;
  /** Meta description and card blurb, about 120–160 characters. */
  description: string;
  /** SEO intro paragraphs shown at the top of the audience page. */
  intro: readonly string[];
  icon: LucideIcon;
  /** Hand-picked "start here" tool slugs, shown first on the role page and home page. */
  featured?: readonly string[];
  faq?: readonly FaqItem[];
};

/**
 * Lifecycle of a tool:
 * - "draft": work in progress; hidden from every listing, route and the sitemap outside `next dev`.
 * - "beta": public, shown with a Beta badge.
 * - "stable": public.
 */
export type ToolStatus = "draft" | "beta" | "stable";

/**
 * Where a tool does its work:
 * - "browser": entirely on the visitor's device; nothing they enter is sent anywhere.
 * - "server": needs a server for part of the job; the tool page says so plainly.
 */
export type ToolProcessing = "browser" | "server";

/** A country other than India that a tool is made for, as an ISO 3166-1 code. */
export type ToolCountry = "AE" | "AU" | "CA" | "DE" | "GB" | "US";

/** Everything the catalog knows about a tool without loading its UI or long-form copy. */
export type ToolMeta = {
  /** URL slug: /tools/<slug>. Must equal the tool's folder name and never change once published. */
  slug: string;
  /** Display name and H1, e.g. "Word Counter". */
  name: string;
  /** <title> override for SEO; defaults to `name`. Keep under ~60 characters with the site suffix. */
  seoTitle?: string;
  /** Meta description, 50–160 characters. */
  description: string;
  /** One-liner for cards and under the H1, up to 90 characters. */
  tagline: string;
  /** Must equal the tool's parent folder name. */
  category: CategorySlug;
  /** One of the category's group slugs. */
  group: string;
  audiences: readonly AudienceSlug[];
  /** Search terms and synonyms users might type ("character count", "letter counter"). */
  keywords: readonly string[];
  icon: LucideIcon;
  /** Hand-picked related tool slugs, shown before automatic suggestions. */
  related?: readonly string[];
  /** ISO date (YYYY-MM-DD) the tool was first published. */
  addedAt: string;
  /** ISO date (YYYY-MM-DD) of the last meaningful change; feeds sitemap `lastmod`. */
  updatedAt: string;
  status: ToolStatus;
  /** Where the tool runs; defaults to "browser". */
  processing?: ToolProcessing;
  /** Set when the tool follows one country's rules outside India: adds a badge and sets the share locale. */
  country?: ToolCountry;
  /** Pins the tool to the home page's featured list. */
  featured?: boolean;
};

/** A tool that is planned but not built yet; listed as "Coming soon" without a page of its own. */
export type PlannedTool = {
  /** The slug the tool will use once built; a live tool with the same slug replaces this entry. */
  slug: string;
  name: string;
  category: CategorySlug;
  group: string;
};

/** A small reference table inside an article section; cells take the same inline markup as paragraphs. */
export type ContentTable = {
  /** Says what the table shows; read out by screen readers and shown above it. */
  caption: string;
  head: readonly string[];
  rows: readonly (readonly string[])[];
};

/** One article section: paragraphs first, then any formulas, then a table. */
export type ContentSection = {
  heading: string;
  /** Plain text; `code` in backticks and [label](/path) links to other pages are allowed. */
  paragraphs: readonly string[];
  /** Formulas, one per line, shown as a block. */
  formula?: readonly string[];
  table?: ContentTable;
};

/** Long-form SEO copy for a tool page, kept apart from the meta so listings stay light. */
export type ToolContent = {
  /** Short numbered steps for the "How to use" block (3–6). */
  howTo: readonly string[];
  /** Explanatory article sections. */
  sections: readonly ContentSection[];
  /** Short bullet list of who uses this and why. */
  useCases: readonly string[];
  faq: readonly FaqItem[];
};

/** Identity helper that type-checks a tool's meta.ts export, including that its group belongs to its category. */
export const defineTool = <C extends CategorySlug>(
  meta: ToolMeta & { category: C; group: GroupSlug<C> },
): ToolMeta => meta;

/** Identity helper that type-checks a tool's content.ts export. */
export const defineContent = (content: ToolContent): ToolContent => content;
