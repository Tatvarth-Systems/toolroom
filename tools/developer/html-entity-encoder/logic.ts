import { CHAR_TO_ENTITY, ENTITY_TO_CHAR } from "./entities";

export type EntityScope = "markup" | "non-ascii";
export type EntityStyle = "named" | "decimal" | "hex";

/** Looks up a name this tool's own list doesn't have; null when it isn't an entity. */
export type EntityLookup = (name: string) => string | null;

/** Characters HTML reads differently when they are written as numbers 128 to 159 (Windows-1252). */
const WINDOWS_1252 =
  "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ";

/** Writes one character as an entity in the chosen style, falling back to a number when it has no name. */
const toEntity = (char: string, style: EntityStyle): string => {
  const code = char.codePointAt(0) ?? 0;
  // &apos; isn't in HTML 4, so &#39; is the version that works everywhere.
  const name = char === "'" ? undefined : CHAR_TO_ENTITY.get(char);
  if (style === "named" && name) return `&${name};`;
  return style === "hex"
    ? `&#x${code.toString(16).toUpperCase()};`
    : `&#${code};`;
};

/** Escapes the characters HTML treats as markup, and optionally everything outside ASCII. */
export const encodeEntities = (
  text: string,
  scope: EntityScope,
  style: EntityStyle,
): string =>
  text.replace(
    scope === "markup" ? /[&<>"']/g : /[&<>"']|[^\0-\x7f]/gu,
    (char) => toEntity(char, style),
  );

/** Turns a numeric entity's code into the character a browser would show. */
const fromCode = (code: number): string => {
  if (code >= 0x80 && code <= 0x9f) return WINDOWS_1252[code - 0x80];
  const valid =
    code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff);
  return valid ? String.fromCodePoint(code) : "\uFFFD";
};

/** Turns entities back into characters, listing any names that don't exist. */
export const decodeEntities = (
  text: string,
  lookup: EntityLookup = () => null,
): { output: string; unknown: string[] } => {
  const unknown = new Set<string>();
  const output = text.replace(
    /&(?:#x([0-9a-f]+)|#(\d+)|([a-z][a-z0-9]*));/gi,
    (entity: string, hex?: string, decimal?: string, name?: string) => {
      if (hex) return fromCode(Number.parseInt(hex, 16));
      if (decimal) return fromCode(Number(decimal));
      const char = ENTITY_TO_CHAR.get(name!) ?? lookup(name!);
      if (char === null) unknown.add(entity);
      return char ?? entity;
    },
  );
  return { output, unknown: [...unknown] };
};

/** Returns whether text still holds something written as an entity, which suggests it was escaped twice. */
export const hasEntities = (text: string): boolean =>
  /&(?:#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/i.test(text);
