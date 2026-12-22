/** Names that would hide something built into TypeScript, or can't be used as a type name. */
const RESERVED = new Set(
  "Array Boolean Date Error Function Map Number Object Promise Record Set String Symbol".split(
    " ",
  ),
);

/** Short forms that Go writes in capitals. */
const INITIALISMS = new Set(
  "API CPU CSS DB DNS HTML HTTP HTTPS ID IP JSON OS RAM SKU SQL SSH TLS TTL UI UID URI URL UTF8 UUID XML".split(
    " ",
  ),
);

/** Splits a key such as `user_name`, `user-name` or `userName` into words. */
const words = (key: string): string[] =>
  key
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);

/** Capitalises the first letter of a word. */
const capitalise = (word: string): string =>
  word.charAt(0).toUpperCase() + word.slice(1);

/** Turns a key into a type name, e.g. `order_items` into `OrderItems`, or "" when nothing usable is left. */
export const toTypeName = (key: string): string => {
  const name = words(key).map(capitalise).join("");
  if (/^\p{N}/u.test(name)) return `Type${name}`;
  return RESERVED.has(name) ? `${name}Value` : name;
};

/** Turns a key into an exported Go field name, e.g. `user_id` into `UserID`. */
export const toGoName = (key: string): string => {
  const name = words(key)
    .map((word) =>
      INITIALISMS.has(word.toUpperCase())
        ? word.toUpperCase()
        : capitalise(word),
    )
    .join("");
  // Go only exports, and so only fills in, names that start with a capital letter.
  return /^\p{Lu}/u.test(name) || !name ? name : `Field${name}`;
};

/** Turns a plural type name into the name of one item, e.g. `Categories` into `Category`. */
export const singular = (name: string): string => {
  if (/(?:ss|us|is|news|series)$/i.test(name)) return name;
  if (/movies$/i.test(name)) return name.slice(0, -1);
  if (/[^aeiou]ies$/i.test(name)) return `${name.slice(0, -3)}y`;
  if (/(?:ss|sh|ch|x|tatus)es$/i.test(name)) return name.slice(0, -2);
  return /[^s]s$/i.test(name) ? name.slice(0, -1) : name;
};
