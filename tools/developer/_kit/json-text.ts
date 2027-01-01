/** JSON as it was written: numbers keep every digit, and repeated keys stay. */
export type JsonNode =
  | { type: "value"; text: string }
  | { type: "array"; items: JsonNode[] }
  | { type: "object"; entries: [key: string, value: JsonNode][] };

const PIECE = /\s*("(?:[^"\\]|\\.)*"|[-+.\w]+|[[\]{}:,])/y;

/** Reads text that is already known to be valid JSON, without turning its numbers into JavaScript numbers. */
export const readJsonText = (text: string): JsonNode => {
  let at = 0;
  /** Returns the next string, number, word or bracket. */
  const next = (): string => {
    PIECE.lastIndex = at;
    const piece = PIECE.exec(text);
    if (!piece) throw new Error("This isn't valid JSON.");
    at = PIECE.lastIndex;
    return piece[1];
  };
  /** Reads the value that starts with a piece. */
  const read = (piece: string): JsonNode => {
    if (piece === "[") {
      const items: JsonNode[] = [];
      for (let part = next(); part !== "]"; part = next())
        if (part !== ",") items.push(read(part));
      return { type: "array", items };
    }
    if (piece === "{") {
      const entries: [string, JsonNode][] = [];
      for (let part = next(); part !== "}"; part = next()) {
        if (part === ",") continue;
        next();
        entries.push([JSON.parse(part) as string, read(next())]);
      }
      return { type: "object", entries };
    }
    return {
      type: "value",
      text: piece.startsWith('"') ? JSON.stringify(JSON.parse(piece)) : piece,
    };
  };
  return read(next());
};

/** Sorts the keys of every object; repeated keys keep their order. */
export const sortJsonText = (node: JsonNode): JsonNode => {
  if (node.type === "array")
    return { type: "array", items: node.items.map(sortJsonText) };
  if (node.type === "value") return node;
  return {
    type: "object",
    entries: node.entries
      .map(([key, value]): [string, JsonNode] => [key, sortJsonText(value)])
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  };
};

/** Writes JSON with an indent, or on one line when the indent is empty. */
export const writeJsonText = (
  node: JsonNode,
  indent: string,
  before = "",
): string => {
  if (node.type === "value") return node.text;
  const isArray = node.type === "array";
  const inner = before + indent;
  const parts = isArray
    ? node.items.map((item) => writeJsonText(item, indent, inner))
    : node.entries.map(
        ([key, value]) =>
          `${JSON.stringify(key)}:${indent && " "}${writeJsonText(value, indent, inner)}`,
      );
  const [open, close] = isArray ? "[]" : "{}";
  if (!parts.length) return open + close;
  return indent
    ? `${open}\n${inner}${parts.join(`,\n${inner}`)}\n${before}${close}`
    : `${open}${parts.join(",")}${close}`;
};
