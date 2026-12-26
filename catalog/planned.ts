import type { CategorySlug, GroupSlug } from "./categories";
import type { PlannedTool } from "./types";

/** Turns a tool name into the slug it will most likely ship under, e.g. "CSV to JSON" → "csv-to-json". */
export const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Lists planned tool names for one group of a category; the group is type-checked against the category. */
export const plan = <C extends CategorySlug>(
  category: C,
  group: GroupSlug<C>,
  names: readonly string[],
): PlannedTool[] =>
  names.map((name) => ({ slug: slugify(name), name, category, group }));

/**
 * Tools on the roadmap, shown as "Coming soon" in their category and group.
 * They have no page of their own. When a live tool ships with the same slug,
 * the catalog drops the planned entry automatically, so this list can be
 * pruned at leisure. Add names like this:
 *
 *   ...plan("media", "audio", ["Audio Trimmer"]),
 */
export const plannedTools: readonly PlannedTool[] = [];
