import { audiences } from "./audiences";
import { categories } from "./categories";
import { contentLoaders } from "./generated/content";
import { toolMetas } from "./generated/metas";
import { plannedTools } from "./planned";
import type {
  Audience,
  AudienceSlug,
  Category,
  CategoryGroup,
  CategorySlug,
  PlannedTool,
  Tone,
  ToolContent,
  ToolMeta,
  ToolProcessing,
} from "./types";

export type {
  Audience,
  Category,
  CategoryGroup,
  PlannedTool,
  ToolContent,
  ToolMeta,
};

export { slugify } from "./planned";

export type WithToolCount<T> = T & { toolCount: number };

/** A category or group with its live tool count and the number of tools still planned. */
export type WithCounts<T> = T & { toolCount: number; plannedCount: number };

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

/** Returns the map key for a group, which is only unique within its category. */
const groupKey = (category: string, group: string): string =>
  `${category}/${group}`;

const toolsByCategory = groupTools((tool) => [tool.category]);
const toolsByGroup = groupTools((tool) => [
  groupKey(tool.category, tool.group),
]);
const toolsByAudience = groupTools((tool) => tool.audiences);

/** Planned tools that haven't shipped yet; a live tool with the same slug replaces its planned entry. */
const upcoming: readonly PlannedTool[] = plannedTools
  .filter((planned) => !toolsBySlug.has(planned.slug))
  .sort((a, b) => a.name.localeCompare(b.name));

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

/** Returns every category in display order, with live and planned tool counts. */
export const getCategoryOverview = (): WithCounts<Category>[] =>
  categories.map((category) => ({
    ...category,
    toolCount: getToolsByCategory(category.slug).length,
    plannedCount: getPlannedTools(category.slug).length,
  }));

/** Returns a group within a category, or undefined. */
export const getGroup = (
  categorySlug: string,
  groupSlug: string,
): CategoryGroup | undefined =>
  getCategory(categorySlug)?.groups.find((group) => group.slug === groupSlug);

/** Returns the public tools in a group, sorted by name. */
export const getToolsByGroup = (categorySlug: string, groupSlug: string) =>
  toolsByGroup.get(groupKey(categorySlug, groupSlug)) ?? [];

/** Returns a category's groups in display order, with live and planned tool counts. */
export const getGroupsWithCounts = (
  categorySlug: string,
): WithCounts<CategoryGroup>[] =>
  (getCategory(categorySlug)?.groups ?? []).map((group) => ({
    ...group,
    toolCount: getToolsByGroup(categorySlug, group.slug).length,
    plannedCount: getPlannedTools(categorySlug, group.slug).length,
  }));

/** Returns every category and group pair, for static params and the sitemap. */
export const getAllGroups = (): {
  category: Category;
  group: CategoryGroup;
}[] =>
  categories.flatMap((category) =>
    category.groups.map((group) => ({ category, group })),
  );

/** Returns planned (not yet built) tools, optionally narrowed to one category or group, sorted by name. */
export const getPlannedTools = (
  categorySlug?: string,
  groupSlug?: string,
): readonly PlannedTool[] =>
  upcoming.filter(
    (planned) =>
      (!categorySlug || planned.category === categorySlug) &&
      (!groupSlug || planned.group === groupSlug),
  );

/** A group as the sidebar shows it: plain data, safe to pass to client components. */
export type NavGroup = {
  slug: string;
  name: string;
  href: string;
  toolCount: number;
  plannedCount: number;
};

/** A category as the sidebar shows it, with its groups; the icon is added by the server component. */
export type NavCategory = NavGroup & {
  shortName: string;
  tone: Tone;
  groups: NavGroup[];
};

/** Returns the compact category → group tree the sidebar renders on every page. */
export const getNavTree = (): NavCategory[] =>
  getCategoryOverview().map((category) => ({
    slug: category.slug,
    name: category.name,
    shortName: category.shortName,
    href: `/categories/${category.slug}`,
    tone: category.tone,
    toolCount: category.toolCount,
    plannedCount: category.plannedCount,
    groups: getGroupsWithCounts(category.slug).map((group) => ({
      slug: group.slug,
      name: group.name,
      href: `/categories/${category.slug}/${group.slug}`,
      toolCount: group.toolCount,
      plannedCount: group.plannedCount,
    })),
  }));

/** Returns where a tool does its work, defaulting to the browser. */
export const toolProcessing = (tool: ToolMeta): ToolProcessing =>
  tool.processing ?? "browser";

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

/** Returns tools to suggest next to a tool: hand-picked first, then same group, same category, then shared audiences. */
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
  add(getToolsByGroup(tool.category, tool.group));
  add(getToolsByCategory(tool.category));
  add(tool.audiences.flatMap(getToolsByAudience));
  return [...picked.values()];
};

/** Returns a role's "start here" tools: hand-picked ones first, topped up with the role's other tools. */
export const getStartHereTools = (slug: string, limit = 6): ToolMeta[] => {
  const picked = (getAudience(slug)?.featured ?? [])
    .map(getTool)
    .filter((tool): tool is ToolMeta => Boolean(tool));
  const rest = getToolsByAudience(slug).filter(
    (tool) => !picked.includes(tool),
  );
  return [...picked, ...rest].slice(0, limit);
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

/** What a search result points at. */
export type SearchKind = "tool" | "category" | "group" | "role" | "planned";

/** The slice of a page the client-side search needs; served as /search-index.json. */
export type SearchEntry = {
  kind: SearchKind;
  /** Unique within the index: the tool slug for tools, `<kind>:<slug>` otherwise. */
  id: string;
  /** The tool slug for tools (matches favorites and recents), the page slug otherwise. */
  slug: string;
  href: string;
  name: string;
  tagline: string;
  category: string;
  categoryName: string;
  tone: Tone;
  keywords: readonly string[];
  featured: boolean;
};

/** Builds the search entry for one tool. */
const toolEntry = (tool: ToolMeta): SearchEntry => {
  const category = getCategory(tool.category);
  return {
    kind: "tool",
    id: tool.slug,
    slug: tool.slug,
    href: `/tools/${tool.slug}`,
    name: tool.name,
    tagline: tool.tagline,
    category: tool.category,
    categoryName: category?.shortName ?? tool.category,
    tone: category?.tone ?? "stone",
    keywords: tool.keywords,
    featured: Boolean(tool.featured),
  };
};

/** Returns search entries for every public tool, featured tools first. */
export const getToolSearchEntries = (): SearchEntry[] =>
  getFeaturedTools(tools.length).map(toolEntry);

/** Builds the full search index: tools, categories, groups, roles, then planned tools. */
export const getSearchIndex = (): SearchEntry[] => [
  ...getToolSearchEntries(),
  ...getCategoryOverview().map((category): SearchEntry => ({
    kind: "category",
    id: `category:${category.slug}`,
    slug: category.slug,
    href: `/categories/${category.slug}`,
    name: category.name,
    tagline: category.description,
    category: category.slug,
    categoryName: "Category",
    tone: category.tone,
    keywords: category.groups.map((group) => group.name),
    featured: false,
  })),
  ...getAllGroups().map(({ category, group }): SearchEntry => ({
    kind: "group",
    id: `group:${category.slug}/${group.slug}`,
    slug: group.slug,
    href: `/categories/${category.slug}/${group.slug}`,
    name: group.title,
    tagline: group.description,
    category: category.slug,
    categoryName: category.shortName,
    tone: category.tone,
    keywords: [group.name],
    featured: false,
  })),
  ...getActiveAudiences().map((audience): SearchEntry => ({
    kind: "role",
    id: `role:${audience.slug}`,
    slug: audience.slug,
    href: `/for/${audience.slug}`,
    name: audience.title,
    tagline: audience.description,
    category: "",
    categoryName: "Role",
    tone: "stone",
    keywords: [audience.name],
    featured: false,
  })),
  ...getPlannedTools().map((planned): SearchEntry => {
    const category = getCategory(planned.category);
    const group = getGroup(planned.category, planned.group);
    return {
      kind: "planned",
      id: `planned:${planned.slug}`,
      slug: planned.slug,
      href: `/categories/${planned.category}/${planned.group}`,
      name: planned.name,
      tagline: `Coming soon to ${group?.name ?? category?.shortName ?? "ToolRoom"}`,
      category: planned.category,
      categoryName: category?.shortName ?? planned.category,
      tone: category?.tone ?? "stone",
      keywords: [],
      featured: false,
    };
  }),
];

/** Returns the latest `updatedAt` among the given tools, for sitemap lastmod. */
export const latestUpdate = (list: readonly ToolMeta[]): string | undefined =>
  list.reduce<string | undefined>(
    (latest, tool) =>
      !latest || tool.updatedAt > latest ? tool.updatedAt : latest,
    undefined,
  );
