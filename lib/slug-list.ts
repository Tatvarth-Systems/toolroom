/** Parses a stored JSON list of slugs, returning [] for anything malformed. */
export const parseSlugList = (raw: string | null): string[] => {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
};

/** Adds the slug to the front of the list, or removes it when already present. */
export const toggleSlug = (list: readonly string[], slug: string): string[] =>
  list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list];

/** Moves the slug to the front of the list, keeping at most `max` entries. */
export const pushRecentSlug = (
  list: readonly string[],
  slug: string,
  max: number,
): string[] => [slug, ...list.filter((s) => s !== slug)].slice(0, max);
