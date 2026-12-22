import type { CodeResult } from "../_kit/code-result";
import { indentText, type Indent } from "../_kit/indent";
import { parseXml, type XmlElement, type XmlNode } from "../_kit/xml";

export type XmlOptions = {
  mode: "format" | "minify";
  indent: Indent;
  removeComments: boolean;
  /** Puts every attribute on a line of its own when a tag has more than one. */
  wrapAttributes: boolean;
};

export type FormattedXml = { output: string; elements: number };

/** Writes a node exactly as it was read, apart from the spacing inside tags. */
const verbatim = (node: XmlNode, removeComments: boolean): string => {
  if (node.type !== "element")
    return node.type === "comment" && removeComments ? "" : node.raw;
  const start = `<${node.name}${attributeText(node, " ")}`;
  if (node.selfClosing) return `${start}/>`;
  const inner = node.children
    .map((child) => verbatim(child, removeComments))
    .join("");
  return `${start}>${inner}</${node.name}>`;
};

/** Writes the attributes of an element, each after the given gap. */
const attributeText = (element: XmlElement, gap: string): string =>
  element.attributes
    .map(({ name, value, quote }) => `${gap}${name}=${quote}${value}${quote}`)
    .join("");

/** Returns whether the spacing inside an element is part of its content. */
const keepsSpacing = (element: XmlElement): boolean =>
  element.attributes.some(
    ({ name, value }) => name === "xml:space" && value === "preserve",
  ) ||
  element.children.some(
    (child) =>
      child.type === "cdata" || (child.type === "text" && child.raw.trim()),
  ) ||
  // <a> </a> holds one space on purpose; a line break is only layout.
  (element.children.length === 1 &&
    element.children[0].type === "text" &&
    !element.children[0].raw.includes("\n"));

/** Counts the elements in a list of nodes. */
const countElements = (nodes: readonly XmlNode[]): number =>
  nodes.reduce(
    (sum, node) =>
      node.type === "element" ? sum + 1 + countElements(node.children) : sum,
    0,
  );

/** Formats or minifies XML without changing any text, comment or CDATA section. */
export const formatXml = (
  text: string,
  options: XmlOptions,
): CodeResult<FormattedXml> => {
  const parsed = parseXml(text);
  if (!parsed.ok) return parsed;
  const { removeComments } = options;
  const minify = options.mode === "minify";
  const unit = minify ? "" : indentText(options.indent);
  const newline = minify ? "" : "\n";

  /** Writes a list of nodes, each on its own line at the given depth. */
  const writeAll = (nodes: readonly XmlNode[], depth: number): string =>
    nodes
      .filter(
        (node) =>
          node.type !== "text" && !(node.type === "comment" && removeComments),
      )
      .map((node) => `${unit.repeat(depth)}${write(node, depth)}`)
      .join(newline);

  /** Writes one node, whose first line is already indented. */
  const write = (node: XmlNode, depth: number): string => {
    if (node.type !== "element") return node.raw;
    const wrap =
      !minify && options.wrapAttributes && node.attributes.length > 1;
    const attributes = attributeText(
      node,
      wrap ? `\n${unit.repeat(depth + 1)}` : " ",
    );
    const start = `<${node.name}${attributes}`;
    if (node.selfClosing) return `${start}/>`;
    const end = `</${node.name}>`;
    if (keepsSpacing(node))
      return `${start}>${node.children.map((child) => verbatim(child, removeComments)).join("")}${end}`;
    const inner = writeAll(node.children, depth + 1);
    return inner
      ? `${start}>${newline}${inner}${newline}${unit.repeat(depth)}${end}`
      : `${start}>${end}`;
  };

  return {
    ok: true,
    value: {
      output: writeAll(parsed.value, 0) + newline,
      elements: countElements(parsed.value),
    },
  };
};
