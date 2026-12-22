/** Toolbar and keyboard edits for the Markdown editor, as plain functions of the text and the selection. */

export type Selection = { text: string; start: number; end: number };

/** Replace text[from, to) with insert, then select [selectStart, selectEnd) in the new text. */
export type Edit = {
  from: number;
  to: number;
  insert: string;
  selectStart: number;
  selectEnd: number;
};

/** Start of the line holding a position. */
const lineStart = (text: string, at: number): number =>
  text.lastIndexOf("\n", at - 1) + 1;

/** End of the line holding a position, before its line break. */
const lineEnd = (text: string, at: number): number => {
  const next = text.indexOf("\n", at);
  return next === -1 ? text.length : next;
};

/** Wraps the selection in a marker such as ** or `, or removes it when it is already there. */
export const toggleWrap = (
  { text, start, end }: Selection,
  marker: string,
  placeholder: string,
): Edit => {
  const size = marker.length;
  const before = text.slice(start - size, start);
  const after = text.slice(end, end + size);
  if (before === marker && after === marker)
    return {
      from: start - size,
      to: end + size,
      insert: text.slice(start, end),
      selectStart: start - size,
      selectEnd: end - size,
    };
  const selected = text.slice(start, end);
  // Keep spaces picked up by a double-click outside the markers: "**word** " not "**word **".
  const lead = /^\s*/.exec(selected)![0];
  const trail = /\s*$/.exec(selected.slice(lead.length))![0];
  const core =
    selected.slice(lead.length, selected.length - trail.length) || placeholder;
  const insert = `${lead}${marker}${core}${marker}${trail}`;
  const coreStart = start + lead.length + size;
  return {
    from: start,
    to: end,
    insert,
    selectStart: coreStart,
    selectEnd: coreStart + core.length,
  };
};

/** Inline code for a selection within a line, or a fenced block for several lines. */
export const toggleCode = (selection: Selection): Edit => {
  const { text, start, end } = selection;
  const selected = text.slice(start, end);
  if (!selected.includes("\n")) return toggleWrap(selection, "`", "code");
  const from = lineStart(text, start);
  const to = lineEnd(text, end);
  const insert = `\`\`\`\n${text.slice(from, to)}\n\`\`\``;
  return { from, to, insert, selectStart: from + 3, selectEnd: from + 3 };
};

/** Makes a link from the selection, selecting the address to type over; a selected address becomes the target. */
export const makeLink = ({ text, start, end }: Selection): Edit => {
  const selected = text.slice(start, end).trim();
  if (/^(https?:\/\/|www\.)\S+$/i.test(selected)) {
    const insert = `[link text](${selected})`;
    return {
      from: start,
      to: end,
      insert,
      selectStart: start + 1,
      selectEnd: start + 10,
    };
  }
  const label = selected || "link text";
  const insert = `[${label}](https://)`;
  const url = start + label.length + 3;
  return { from: start, to: end, insert, selectStart: url, selectEnd: url + 8 };
};

export type LineStyle = "heading" | "quote" | "bullet" | "numbered" | "task";

/** Markers each line style starts a line with, and how to recognise one that is there already. */
const LINE_MARKERS: Record<
  LineStyle,
  { add: (index: number) => string; found: RegExp }
> = {
  heading: { add: () => "## ", found: /^#{1,6}\s+/ },
  quote: { add: () => "> ", found: /^>\s?/ },
  bullet: { add: () => "- ", found: /^[-*+]\s+(?!\[[ xX]\])/ },
  numbered: { add: (index) => `${index + 1}. `, found: /^\d+[.)]\s+/ },
  task: { add: () => "- [ ] ", found: /^[-*+]\s+\[[ xX]\]\s+/ },
};

/** Any list or block marker a line may already have, replaced when another style is chosen. */
const ANY_MARKER =
  /^(?:#{1,6}\s+|>\s?|[-*+]\s+\[[ xX]\]\s+|[-*+]\s+|\d+[.)]\s+)/;

/** Starts every selected line with a heading, quote or list marker, or removes it when all lines have it. */
export const toggleLines = (
  { text, start, end }: Selection,
  style: LineStyle,
): Edit => {
  const from = lineStart(text, start);
  // A selection ending at the very start of a line doesn't include that line.
  const to = lineEnd(
    text,
    end > start && text[end - 1] === "\n" ? end - 1 : end,
  );
  const lines = text.slice(from, to).split("\n");
  const marker = LINE_MARKERS[style];
  const filled = lines.filter((line) => line.trim());
  const remove =
    filled.length > 0 && filled.every((line) => marker.found.test(line));
  let index = 0;
  const changed = lines.map((line) => {
    if (!line.trim() && lines.length > 1) return line;
    if (remove) return line.replace(marker.found, "");
    const indent = /^\s*/.exec(line)![0];
    return `${indent}${marker.add(index++)}${line.slice(indent.length).replace(ANY_MARKER, "")}`;
  });
  const insert = changed.join("\n");
  // A single line keeps the caret where it was, moved by the change in marker length.
  if (lines.length === 1) {
    const shift = insert.length - lines[0].length;
    const caret = Math.max(from, Math.min(from + insert.length, end + shift));
    return {
      from,
      to,
      insert,
      selectStart: start === end ? caret : from,
      selectEnd: caret,
    };
  }
  return {
    from,
    to,
    insert,
    selectStart: from,
    selectEnd: from + insert.length,
  };
};

/** Inserts a block, such as a table or a rule, on lines of its own, selecting part of it or placing the caret after it. */
export const insertBlock = (
  { text, start, end }: Selection,
  block: string,
  select: [number, number] = [block.length, block.length],
): Edit => {
  const before = text.slice(0, start);
  const after = text.slice(end);
  const lead = !before
    ? ""
    : before.endsWith("\n\n")
      ? ""
      : before.endsWith("\n")
        ? "\n"
        : "\n\n";
  const trail = !after
    ? "\n"
    : after.startsWith("\n\n")
      ? ""
      : after.startsWith("\n")
        ? "\n"
        : "\n\n";
  const insert = `${lead}${block}${trail}`;
  const at = start + lead.length;
  return {
    from: start,
    to: end,
    insert,
    selectStart: at + select[0],
    selectEnd: at + select[1],
  };
};

export const TABLE_BLOCK =
  "| Column 1 | Column 2 |\n| --- | --- |\n| Text | Text |";

/** Continues a list when Enter is pressed at the end of an item, or ends it on an empty item; null otherwise. */
export const continueList = ({ text, start, end }: Selection): Edit | null => {
  if (start !== end) return null;
  const from = lineStart(text, start);
  const line = text.slice(from, start);
  if (text.slice(start, lineEnd(text, start)).trim()) return null;
  const match =
    /^(\s*)(?:([-*+])\s+(\[[ xX]\]\s+)?|(\d+)([.)])\s+|(>\s?))/.exec(line);
  if (!match) return null;
  const [marker, indent, bullet, task, number, dot, quote] = match;
  if (!line.slice(marker.length).trim())
    // Enter on an empty item ends the list, leaving a blank line.
    return { from, to: start, insert: "", selectStart: from, selectEnd: from };
  const next = quote
    ? `${indent}> `
    : bullet
      ? `${indent}${bullet} ${task ? "[ ] " : ""}`
      : `${indent}${Number(number) + 1}${dot} `;
  const insert = `\n${next}`;
  return {
    from: start,
    to: start,
    insert,
    selectStart: start + insert.length,
    selectEnd: start + insert.length,
  };
};
