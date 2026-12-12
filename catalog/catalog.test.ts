import { describe, expect, it } from "vitest";

import { audiences } from "./audiences";
import { categories } from "./categories";
import { contentLoaders } from "./generated/content";
import { toolMetas, toolSources } from "./generated/metas";
import { getAllTools, getRelatedTools } from "./index";
import type { Audience, Category, ToolContent, ToolMeta } from "./types";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const categorySlugs = new Set<string>(categories.map((c) => c.slug));
const audienceSlugs = new Set<string>(audiences.map((a) => a.slug));
const allSlugs = new Set(toolMetas.map((t) => t.slug));
const published = toolMetas.filter((t) => t.status !== "draft");

/** Counts whitespace-separated words across strings. */
const countWords = (texts: readonly string[]): number =>
  texts.join(" ").split(/\s+/).filter(Boolean).length;

/** Returns every string inside a tool's content, for TODO and length checks. */
const contentStrings = (content: ToolContent): string[] => [
  ...content.howTo,
  ...content.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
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
    ]);
    expect(errors).toEqual([]);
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

describe("catalog getters", () => {
  it("never expose drafts outside next dev", () => {
    expect(getAllTools().every((tool) => tool.status !== "draft")).toBe(true);
  });

  it("never suggest a tool as related to itself", () => {
    for (const tool of getAllTools()) {
      expect(getRelatedTools(tool.slug).map((t) => t.slug)).not.toContain(
        tool.slug,
      );
    }
  });
});
