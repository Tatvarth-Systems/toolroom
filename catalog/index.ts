import { audiences } from "./audiences";
import { categories } from "./categories";
import { contentLoaders } from "./generated/content";
import { toolMetas } from "./generated/metas";
import type {
  Audience,
  AudienceSlug,
  Category,
  CategorySlug,
  Tone,
  ToolContent,
  ToolMeta,
} from "./types";

export type { Audience, Category, ToolContent, ToolMeta };

export type WithToolCount<T> = T & { toolCount: number };

/** How long a tool keeps its "New" badge after `addedAt`. */
const NEW_TOOL_DAYS = 30;

/** Drafts are previewable in `next dev` only; builds, tests and production never include them. */
const showDrafts = process.env.NODE_ENV === "development";

/** Returns whether a tool may appear on the site in the current environment. */
const isVisible = (tool: ToolMeta): boolean =>
  showDrafts || tool.status !== "draft";

const tools: readonly ToolMeta[] = toolMetas
  .filter(isVisible)
  .sort((a, b) => a.name.localeCompare(b.name));

const toolsBySlug = new Map(tools.map((tool) => [tool.slug, tool]));

/** Groups visible tools by a key derived from each tool (one tool may land in several groups). */
const groupTools = (keysOf: (tool: ToolMeta) => readonly string[]) => {
  const groups = new Map<string, ToolMeta[]>();
  for (const tool of tools) {
    for (const key of keysOf(tool)) {
      groups.set(key, [...(groups.get(key) ?? []), tool]);
    }
  }
  return groups;
};

const toolsByCategory = groupTools((tool) => [tool.category]);
const toolsByAudience = groupTools((tool) => tool.audiences);

/** Returns every public tool, sorted by name. */
export const getAllTools = (): readonly ToolMeta[] => tools;

/** Returns a public tool by slug, or undefined. */
export const getTool = (slug: string): ToolMeta | undefined =>
  toolsBySlug.get(slug);

/** Returns a category by slug, whether or not it has tools yet. */
export const getCategory = (slug: string): Category | undefined =>
  categories.find((category) => category.slug === slug);

/** Returns the public tools in a category, sorted by name. */
export const getToolsByCategory = (slug: CategorySlug | string) =>
  toolsByCategory.get(slug) ?? [];

/** Returns categories that have at least one public tool, in display order, with their tool counts. */
export const getActiveCategories = (): WithToolCount<Category>[] =>
  categories
    .map((category) => ({
      ...category,
      toolCount: getToolsByCategory(category.slug).length,
    }))
    .filter((category) => category.toolCount > 0);

/** Returns an audience by slug, whether or not it has tools yet. */
export const getAudience = (slug: string): Audience | undefined =>
  audiences.find((audience) => audience.slug === slug);

/** Returns the public tools tagged for an audience, sorted by name. */
export const getToolsByAudience = (slug: AudienceSlug | string) =>
  toolsByAudience.get(slug) ?? [];

/** Returns audiences that have at least one public tool, in display order, with their tool counts. */
export const getActiveAudiences = (): WithToolCount<Audience>[] =>
  audiences
    .map((audience) => ({
      ...audience,
      toolCount: getToolsByAudience(audience.slug).length,
    }))
    .filter((audience) => audience.toolCount > 0);

/** Returns tools to suggest next to a tool: hand-picked first, then same category, then shared audiences. */
export const getRelatedTools = (slug: string, limit = 4): ToolMeta[] => {
  const tool = getTool(slug);
  if (!tool) return [];

  const picked = new Map<string, ToolMeta>();
  /** Adds candidates until the limit is reached, skipping the tool itself and duplicates. */
  const add = (candidates: readonly (ToolMeta | undefined)[]) => {
    for (const candidate of candidates) {
      if (picked.size >= limit) return;
      if (candidate && candidate.slug !== slug) {
        picked.set(candidate.slug, candidate);
      }
    }
  };

  add((tool.related ?? []).map(getTool));
  add(getToolsByCategory(tool.category));
  add(tool.audiences.flatMap(getToolsByAudience));
  return [...picked.values()];
};

/** Returns the most recently added public tools. */
export const getNewestTools = (limit = 8): ToolMeta[] =>
  [...tools].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, limit);

/** Returns featured tools, topped up with the newest ones when fewer are featured. */
export const getFeaturedTools = (limit = 8): ToolMeta[] => {
  const featured = tools.filter((tool) => tool.featured);
  const rest = getNewestTools(tools.length).filter((tool) => !tool.featured);
  return [...featured, ...rest].slice(0, limit);
};

/** Returns whether a tool was added within the last NEW_TOOL_DAYS days of `now`. */
export const isNewTool = (tool: ToolMeta, now: Date = new Date()): boolean =>
  now.getTime() - new Date(tool.addedAt).getTime() <
  NEW_TOOL_DAYS * 24 * 60 * 60 * 1000;

/** Loads a public tool's long-form copy, or undefined when the tool doesn't exist. */
export const getToolContent = async (
  slug: string,
): Promise<ToolContent | undefined> => {
  const load = getTool(slug) && contentLoaders[slug];
  return load ? (await load()).content : undefined;
};

/** The slice of a tool the client-side search needs; served as /search-index.json. */
export type SearchEntry = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  categoryName: string;
  tone: Tone;
  keywords: readonly string[];
  featured: boolean;
};

/** Builds the search index for every public tool, featured tools first. */
export const getSearchIndex = (): SearchEntry[] =>
  getFeaturedTools(tools.length).map((tool) => {
    const category = getCategory(tool.category);
    return {
      slug: tool.slug,
      name: tool.name,
      tagline: tool.tagline,
      category: tool.category,
      categoryName: category?.shortName ?? tool.category,
      tone: category?.tone ?? "stone",
      keywords: tool.keywords,
      featured: Boolean(tool.featured),
    };
  });

/** Returns the latest `updatedAt` among the given tools, for sitemap lastmod. */
export const latestUpdate = (list: readonly ToolMeta[]): string | undefined =>
  list.reduce<string | undefined>(
    (latest, tool) =>
      !latest || tool.updatedAt > latest ? tool.updatedAt : latest,
    undefined,
  );
