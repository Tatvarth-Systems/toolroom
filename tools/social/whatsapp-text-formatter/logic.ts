export type Marker = "*" | "_" | "~" | "`" | "```";

/** Puts a marker on both sides of each line, or takes it off when it is there already. Spaces stay outside, or WhatsApp ignores the marker. */
export const toggleMarker = (text: string, marker: Marker): string => {
  if (marker === "```") {
    const isOn =
      text.length > 6 && text.startsWith(marker) && text.endsWith(marker);
    return isOn ? text.slice(3, -3) : `${marker}${text}${marker}`;
  }
  const lines = text.split("\n");
  /** Tells whether a line has the marker on both sides. */
  const isOn = (line: string): boolean => {
    const bare = line.trim();
    return bare.length > 2 && bare.startsWith(marker) && bare.endsWith(marker);
  };
  const filled = lines.filter((line) => line.trim());
  const takeOff = filled.length > 0 && filled.every(isOn);
  return lines
    .map((line) => {
      const [, before, bare, after] = /^(\s*)(.*?)(\s*)$/u.exec(line) ?? [];
      if (!bare) return line;
      if (takeOff) return `${before}${bare.slice(1, -1)}${after}`;
      return isOn(line) ? line : `${before}${marker}${bare}${marker}${after}`;
    })
    .join("\n");
};

export type LineKind = "bullets" | "numbers" | "quote";

const LINE_START = /^(?:[*-] |\d+\. |> )/;

/** Makes lines a list or a quote, or plain again when they all are one already. */
export const toggleLines = (text: string, kind: LineKind): string => {
  const wanted = { bullets: /^[*-] /, numbers: /^\d+\. /, quote: /^> / }[kind];
  const lines = text.split("\n");
  const filled = lines.filter((line) => line.trim());
  const takeOff =
    filled.length > 0 && filled.every((line) => wanted.test(line));
  let number = 0;
  return lines
    .map((line) => {
      if (!line.trim()) return line;
      const bare = line.replace(LINE_START, "");
      if (takeOff) return bare;
      number += 1;
      return `${{ bullets: "-", numbers: `${number}.`, quote: ">" }[kind]} ${bare}`;
    })
    .join("\n");
};

/** Turns Markdown, as AI chats and note apps write it, into the signs that WhatsApp knows. */
export const fromMarkdown = (text: string): string =>
  text
    .split(/(```[\s\S]*?```|`[^`\n]+`)/)
    .map((part, index) => {
      // Every second part is code, which stays as it is, without the name of its language.
      if (index % 2) return part.replace(/^```\w+\n/, "```\n");
      return part
        .replace(/!\[([^\]\n]*)\]\(([^)\s]+)[^)\n]*\)/g, "$2")
        .replace(/\[([^\]\n]+)\]\(([^)\s]+)[^)\n]*\)/g, (_, name, link) =>
          name === link ? link : `${name}: ${link}`,
        )
        .replace(/^(\s*)[*+] (?=\S)/gm, "$1- ")
        .replace(/(?<![*\w])\*(?![*\s])([^*\n]+?)(?<!\s)\*(?![*\w])/g, "_$1_")
        .replace(/\*\*\*(?=\S)([^\n]+?)(?<=\S)\*\*\*/g, "*_$1_*")
        .replace(/(\*\*|__)(?=\S)([^\n]+?)(?<=\S)\1/g, "*$2*")
        .replace(/~~(?=\S)([^\n]+?)(?<=\S)~~/g, "~$1~")
        .replace(
          /^#{1,6}[ \t]+(.+?)[ \t]*#*$/gm,
          (_, title: string) => `*${title.replace(/\*/g, "")}*`,
        )
        .replace(/^[ \t]*(?:-{3,}|\*{3,}|_{3,})[ \t]*$/gm, "");
    })
    .join("");

/** Part of a line with its formatting. */
export type Span = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  code?: boolean;
};

export type Block =
  | { kind: "text" | "quote" | "bullet"; spans: Span[] }
  | { kind: "number"; number: string; spans: Span[] }
  | { kind: "code"; text: string };

const STYLES = { "*": "bold", _: "italic", "~": "strike" } as const;

/** Reads the formatting inside one line. */
export const readSpans = (
  line: string,
  style: Omit<Span, "text"> = {},
): Span[] => {
  // A sign counts only when it touches the words inside and no letter outside.
  const match =
    /(?<![\p{L}\p{N}])(?:`([^`]+)`|([*_~])(?=\S)(.+?)(?<=\S)\2)(?![\p{L}\p{N}])/u.exec(
      line,
    );
  if (!match) return line ? [{ text: line, ...style }] : [];
  const [whole, code, sign, inner] = match;
  const before = line.slice(0, match.index);
  return [
    ...(before ? [{ text: before, ...style }] : []),
    ...(code
      ? [{ text: code, ...style, code: true }]
      : readSpans(inner, {
          ...style,
          [STYLES[sign as keyof typeof STYLES]]: true,
        })),
    ...readSpans(line.slice(match.index + whole.length), style),
  ];
};

/** Reads one line as text, a quote or an item of a list. */
const readLine = (line: string): Block => {
  if (/^> /.test(line))
    return { kind: "quote", spans: readSpans(line.slice(2)) };
  if (/^[*-] \S/.test(line))
    return { kind: "bullet", spans: readSpans(line.slice(2)) };
  const number = /^(\d+)\. (?=\S)/.exec(line);
  if (number)
    return {
      kind: "number",
      number: number[1],
      spans: readSpans(line.slice(number[0].length)),
    };
  return { kind: "text", spans: readSpans(line) };
};

/** Reads a message the way WhatsApp shows it. */
export const readMessage = (text: string): Block[] =>
  text.split(/```([\s\S]+?)```/).flatMap((part, index): Block[] => {
    if (index % 2)
      return [{ kind: "code", text: part.replace(/^\n|\n$/g, "") }];
    const lines = part.split("\n");
    // The breaks right around a block of code belong to the block.
    if (index > 0 && lines[0] === "") lines.shift();
    if (index % 2 === 0 && text.length > part.length && lines.at(-1) === "")
      lines.pop();
    return lines.map(readLine);
  });
