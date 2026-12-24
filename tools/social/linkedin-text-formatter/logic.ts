export type ListKind = "bullets" | "arrows" | "checks" | "numbers";

const SIGNS = { bullets: "•", arrows: "→", checks: "✓" } as const;
const MARKER = /^(\s*)(?:[•→✓]|\d+\.)\s+/;

/** Puts a sign or number before each line, or takes it away when all lines have it. */
export const toggleList = (text: string, kind: ListKind): string => {
  const lines = text.split("\n");
  const filled = lines.filter((line) => line.trim());
  const has = (line: string) =>
    kind === "numbers"
      ? /^\s*\d+\.\s/.test(line)
      : line.trimStart().startsWith(`${SIGNS[kind]} `);
  const isList = filled.length > 0 && filled.every(has);
  let number = 0;
  return lines
    .map((line) => {
      if (!line.trim()) return line;
      const bare = line.replace(MARKER, "$1");
      if (isList) return bare;
      number += 1;
      return `${kind === "numbers" ? `${number}.` : SIGNS[kind]} ${bare.trimStart()}`;
    })
    .join("\n");
};
