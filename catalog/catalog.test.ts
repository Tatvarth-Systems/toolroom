import { describe, expect, it } from "vitest";

import { inlineLinks } from "@/lib/inline-markup";

import { audiences } from "./audiences";
import { categories as categoryEntries } from "./categories";
import { contentLoaders } from "./generated/content";
import { toolMetas, toolSources } from "./generated/metas";
import {
  getAllTools,
  getPlannedTools,
  getRelatedTools,
  getSearchIndex,
  getToolsByGroup,
} from "./index";
import { plannedTools } from "./planned";
import type { Audience, Category, ToolContent, ToolMeta } from "./types";

// Widened from the `as const` literals so checks like `length === 0` type-check.
const categories: readonly Category[] = categoryEntries;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const categorySlugs = new Set<string>(categories.map((c) => c.slug));
const audienceSlugs = new Set<string>(audiences.map((a) => a.slug));
const allSlugs = new Set(toolMetas.map((t) => t.slug));
const published = toolMetas.filter((t) => t.status !== "draft");
const publishedSlugs = new Set(published.map((t) => t.slug));
const SITE_SUFFIX = " | ToolRoom";
const MAX_TITLE = 60;

/** Returns whether a group slug exists in the given category. */
const hasGroup = (category: string, group: string): boolean =>
  categories.some(
    (c) => c.slug === category && c.groups.some((g) => g.slug === group),
  );

/** Counts whitespace-separated words across strings. */
const countWords = (texts: readonly string[]): number =>
  texts.join(" ").split(/\s+/).filter(Boolean).length;

/** Returns every string inside a tool's content, for TODO and length checks. */
const contentStrings = (content: ToolContent): string[] => [
  ...content.howTo,
  ...content.sections.flatMap((s) => [
    s.heading,
    ...s.paragraphs,
    ...(s.formula ?? []),
    ...(s.table
      ? [s.table.caption, ...s.table.head, ...s.table.rows.flat()]
      : []),
  ]),
  ...content.useCases,
  ...content.faq.flatMap((f) => [f.question, f.answer]),
];

/** Collects human-readable problems for a value check, so one failing test lists them all. */
const problems = <T>(
  items: readonly T[],
  check: (item: T) => (string | false)[],
): string[] => items.flatMap((item) => check(item).filter(Boolean) as string[]);

describe("categories and audiences", () => {
  it("have unique kebab-case slugs", () => {
    for (const list of [categories, audiences]) {
      const slugs = list.map((item) => item.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      slugs.forEach((slug) => expect(slug).toMatch(SLUG));
    }
  });

  it("have SEO-sized descriptions and an intro", () => {
    const groups: readonly (Category | Audience)[] = [
      ...categories,
      ...audiences,
    ];
    const errors = problems(groups, (item) => [
      (item.description.length < 50 || item.description.length > 160) &&
        `${item.slug}: description is ${item.description.length} chars (want 50–160)`,
      item.intro.length === 0 && `${item.slug}: intro is empty`,
      `${item.title}${SITE_SUFFIX}`.length > MAX_TITLE &&
        `${item.slug}: title is too long with the site suffix (max ${MAX_TITLE - SITE_SUFFIX.length} chars)`,
    ]);
    expect(errors).toEqual([]);
  });

  it("each have an FAQ of at least 3 questions, shown on the page and in rich results", () => {
    const items: readonly (Category | Audience)[] = [
      ...categories,
      ...audiences,
    ];
    const errors = problems(items, (item) => [
      (item.faq?.length ?? 0) < 3 &&
        `${item.slug}: needs an FAQ of at least 3 questions`,
      ...(item.faq ?? []).map(
        (entry) =>
          (entry.answer.length < 40 || entry.answer.length > 400) &&
          `${item.slug}: "${entry.question}" answer is ${entry.answer.length} chars (want 40–400)`,
      ),
    ]);
    expect(errors).toEqual([]);
  });
});

describe("category groups", () => {
  it("have unique kebab-case slugs within each category", () => {
    const errors = problems(categories, (category) => {
      const slugs = category.groups.map((g) => g.slug);
      return [
        category.groups.length === 0 && `${category.slug}: has no groups`,
        new Set(slugs).size !== slugs.length &&
          `${category.slug}: duplicate group slugs`,
        ...slugs.map(
          (slug) =>
            !SLUG.test(slug) && `${category.slug}/${slug}: not kebab-case`,
        ),
      ];
    });
    expect(errors).toEqual([]);
  });

  it("have complete SEO copy, since every group page is indexed", () => {
    const groups = categories.flatMap((category) =>
      category.groups.map((group) => ({
        ...group,
        path: `${category.slug}/${group.slug}`,
      })),
    );
    const errors = problems(groups, (group) => [
      `${group.title}${SITE_SUFFIX}`.length > MAX_TITLE &&
        `${group.path}: title is too long with the site suffix (max ${MAX_TITLE - SITE_SUFFIX.length} chars)`,
      (group.description.length < 50 || group.description.length > 160) &&
        `${group.path}: description is ${group.description.length} chars (want 50–160)`,
      group.intro.length === 0 && `${group.path}: intro is empty`,
      "faq" in group &&
        (group.faq as readonly unknown[]).length < 3 &&
        `${group.path}: a group FAQ needs at least 3 questions`,
    ]);
    expect(errors).toEqual([]);
  });

  it("each list at least one live or planned tool, so no page is an empty shell", () => {
    const errors = categories.flatMap((category) =>
      category.groups
        .filter(
          (group) =>
            getToolsByGroup(category.slug, group.slug).length +
              getPlannedTools(category.slug, group.slug).length ===
            0,
        )
        .map(
          (group) => `${category.slug}/${group.slug}: no live or planned tools`,
        ),
    );
    expect(errors).toEqual([]);
  });
});

describe("planned tools", () => {
  it("use unique kebab-case slugs", () => {
    const slugs = plannedTools.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    slugs.forEach((slug) => expect(slug).toMatch(SLUG));
  });

  it("belong to a known category and group", () => {
    const errors = problems(plannedTools, (planned) => [
      !hasGroup(planned.category, planned.group) &&
        `${planned.slug}: unknown group "${planned.category}/${planned.group}"`,
    ]);
    expect(errors).toEqual([]);
  });

  it("drop out of Coming soon once a live tool ships with the same slug", () => {
    const upcoming = getPlannedTools().map((p) => p.slug);
    expect(upcoming.filter((slug) => publishedSlugs.has(slug))).toEqual([]);
  });
});

describe("tool folders", () => {
  it("each have a meta whose slug and category match the folder", () => {
    const errors = problems(toolMetas, (tool) => {
      const source = toolSources[tool.slug];
      return [
        !source &&
          `meta slug "${tool.slug}" doesn't match its folder name (folders: ${Object.keys(toolSources).join(", ")})`,
        !!source &&
          source.category !== tool.category &&
          `${source.dir}: meta.category is "${tool.category}" but the folder is in "${source.category}"`,
      ];
    });
    expect(errors).toEqual([]);
    expect(toolMetas).toHaveLength(Object.keys(toolSources).length);
  });

  it("each have a content loader", () => {
    expect(Object.keys(contentLoaders).sort()).toEqual(
      Object.keys(toolSources).sort(),
    );
  });
});

describe("tool metas", () => {
  it("use unique slugs", () => {
    expect(allSlugs.size).toBe(toolMetas.length);
  });

  it("reference known categories, audiences and related tools", () => {
    const errors = problems(toolMetas, (tool: ToolMeta) => [
      !categorySlugs.has(tool.category) &&
        `${tool.slug}: unknown category "${tool.category}"`,
      !hasGroup(tool.category, tool.group) &&
        `${tool.slug}: unknown group "${tool.group}" in ${tool.category}`,
      ...tool.audiences.map(
        (a) => !audienceSlugs.has(a) && `${tool.slug}: unknown audience "${a}"`,
      ),
      ...(tool.related ?? []).map(
        (r) =>
          (r === tool.slug && `${tool.slug}: lists itself as related`) ||
          (!allSlugs.has(r) && `${tool.slug}: unknown related tool "${r}"`),
      ),
    ]);
    expect(errors).toEqual([]);
  });

  it("have valid dates with updatedAt on or after addedAt", () => {
    const errors = problems(toolMetas, (tool) => [
      (!ISO_DATE.test(tool.addedAt) ||
        Number.isNaN(Date.parse(tool.addedAt))) &&
        `${tool.slug}: addedAt "${tool.addedAt}" isn't YYYY-MM-DD`,
      (!ISO_DATE.test(tool.updatedAt) ||
        Number.isNaN(Date.parse(tool.updatedAt))) &&
        `${tool.slug}: updatedAt "${tool.updatedAt}" isn't YYYY-MM-DD`,
      tool.updatedAt < tool.addedAt &&
        `${tool.slug}: updatedAt is before addedAt`,
    ]);
    expect(errors).toEqual([]);
  });

  it("are publish-ready unless they are drafts", () => {
    const errors = problems(published, (tool) => [
      tool.name.length > 40 && `${tool.slug}: name over 40 chars`,
      (tool.seoTitle?.length ?? 0) > 60 &&
        `${tool.slug}: seoTitle over 60 chars`,
      (tool.description.length < 50 || tool.description.length > 160) &&
        `${tool.slug}: description is ${tool.description.length} chars (want 50–160)`,
      (tool.tagline.length === 0 || tool.tagline.length > 90) &&
        `${tool.slug}: tagline must be 1–90 chars`,
      tool.audiences.length === 0 && `${tool.slug}: no audiences`,
      tool.keywords.length < 3 && `${tool.slug}: fewer than 3 keywords`,
      /TODO/.test(`${tool.description} ${tool.tagline}`) &&
        `${tool.slug}: meta still has TODOs`,
    ]);
    expect(errors).toEqual([]);
  });
});

describe("tool content", () => {
  it("is complete enough to publish unless the tool is a draft", async () => {
    const errors: string[] = [];
    for (const tool of published) {
      const { content } = await contentLoaders[tool.slug]();
      const words = countWords(
        content.sections.flatMap((section) => section.paragraphs),
      );
      errors.push(
        ...([
          (content.howTo.length < 3 || content.howTo.length > 6) &&
            `${tool.slug}: howTo needs 3–6 steps`,
          content.sections.length < 2 &&
            `${tool.slug}: needs at least 2 article sections`,
          words < 250 && `${tool.slug}: article is ${words} words (want 250+)`,
          content.useCases.length < 2 &&
            `${tool.slug}: needs at least 2 use cases`,
          content.faq.length < 3 && `${tool.slug}: needs at least 3 FAQs`,
          contentStrings(content).some((s) => /TODO/.test(s)) &&
            `${tool.slug}: content still has TODOs`,
        ].filter(Boolean) as string[]),
      );
    }
    expect(errors).toEqual([]);
  });
});

describe("links and duplicates across tool pages", () => {
  it("only link to pages that exist", async () => {
    const paths = new Set<string>([
      ...published.map((tool) => `/tools/${tool.slug}`),
      ...categories.flatMap((category) => [
        `/categories/${category.slug}`,
        ...category.groups.map(
          (group) => `/categories/${category.slug}/${group.slug}`,
        ),
      ]),
    ]);
    const errors: string[] = [];
    for (const tool of published) {
      const { content } = await contentLoaders[tool.slug]();
      for (const href of contentStrings(content).flatMap(inlineLinks)) {
        if (!paths.has(href)) errors.push(`${tool.slug}: broken link ${href}`);
        if (href === `/tools/${tool.slug}`)
          errors.push(`${tool.slug}: links to itself`);
      }
    }
    expect(errors).toEqual([]);
  });

  it("never reuse a title, description or tagline, so pages don't compete in search", () => {
    for (const field of ["description", "tagline"] as const) {
      const values = published.map((tool) => tool[field]);
      expect(new Set(values).size).toBe(values.length);
    }
    const titles = published.map((tool) => tool.seoTitle ?? tool.name);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("never reuse an article paragraph between tools", async () => {
    const seen = new Map<string, string>();
    const errors: string[] = [];
    for (const tool of published) {
      const { content } = await contentLoaders[tool.slug]();
      for (const text of content.sections.flatMap((s) => s.paragraphs)) {
        const owner = seen.get(text);
        if (owner) errors.push(`${tool.slug}: repeats a paragraph of ${owner}`);
        seen.set(text, tool.slug);
      }
    }
    expect(errors).toEqual([]);
  });

  it("use tables whose rows match their header", async () => {
    const errors: string[] = [];
    for (const tool of published) {
      const { content } = await contentLoaders[tool.slug]();
      for (const { heading, table } of content.sections) {
        if (table?.rows.some((row) => row.length !== table.head.length))
          errors.push(`${tool.slug}: uneven table in "${heading}"`);
      }
    }
    expect(errors).toEqual([]);
  });
});

describe("catalog getters", () => {
  it("never expose drafts outside next dev", () => {
    expect(getAllTools().every((tool) => tool.status !== "draft")).toBe(true);
  });

  it("only feature live tools on role pages", () => {
    const errors = problems(audiences as readonly Audience[], (audience) =>
      (audience.featured ?? []).map(
        (slug) =>
          !publishedSlugs.has(slug) &&
          `${audience.slug}: featured tool "${slug}" isn't published`,
      ),
    );
    expect(errors).toEqual([]);
  });

  it("only feature tools that list the role themselves", () => {
    const errors = problems(audiences as readonly Audience[], (audience) =>
      (audience.featured ?? []).map(
        (slug) =>
          !toolMetas
            .find((tool) => tool.slug === slug)
            ?.audiences.some((role) => role === audience.slug) &&
          `${audience.slug}: featured tool "${slug}" doesn't list this role`,
      ),
    );
    expect(errors).toEqual([]);
  });

  it("build a search index with unique ids and in-site links", () => {
    const index = getSearchIndex();
    const ids = index.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(index.every((entry) => entry.href.startsWith("/"))).toBe(true);
    expect(index.filter((e) => e.kind === "tool")).toHaveLength(
      getAllTools().length,
    );
  });

  it("never suggest a tool as related to itself", () => {
    for (const tool of getAllTools()) {
      expect(getRelatedTools(tool.slug).map((t) => t.slug)).not.toContain(
        tool.slug,
      );
    }
  });
});
