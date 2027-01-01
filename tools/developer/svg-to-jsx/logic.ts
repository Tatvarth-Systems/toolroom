import { readLength } from "@/tools/design/_kit/svg";

import type { CodeResult } from "../_kit/code-result";
import {
  parseXml,
  type XmlAttribute,
  type XmlElement,
  type XmlNode,
} from "../_kit/xml";

export type SvgOptions = {
  output: "component" | "jsx";
  name: string;
  typescript: boolean;
  /** Replaces colours with currentColor, so the icon follows the text colour. */
  currentColor: boolean;
  /** Drops width and height, so CSS or props set the size. */
  removeSize: boolean;
};

export type JsxResult = { code: string; notes: string[] };

/** An attribute ready to print: `text` is a string, `code` goes inside curly brackets. */
type JsxAttribute = { name: string; text?: string; code?: string };

const LINE_LENGTH = 80;
/** Leftovers from drawing programs that browsers ignore. */
const DROPPED_ELEMENTS = new Set(["metadata", "script"]);
const DROPPED_ATTRIBUTES = new Set(["version", "baseProfile", "xml:space"]);
const COLOR_NAMES = new Set(["fill", "stroke", "color"]);
const NOT_A_COLOR =
  /^(?:none|transparent|currentcolor|inherit|initial|unset|context-(?:fill|stroke)|url\(.*|var\(.*)$/i;
const ENTITIES: Record<string, string> = {
  lt: "<",
  gt: ">",
  amp: "&",
  quot: '"',
  apos: "'",
};

/** Attributes without a dash that React writes in its own way. */
const REACT_NAMES: Record<string, string> = {
  class: "className",
  tabindex: "tabIndex",
  crossorigin: "crossOrigin",
  fetchpriority: "fetchPriority",
  referrerpolicy: "referrerPolicy",
  hreflang: "hrefLang",
};
/** Elements in which a space between two parts can be seen. */
const TEXT_ELEMENTS = /^(?:text|tspan|textPath)$/;

/** Turns `stroke-width` or `xml:lang` into `strokeWidth` or `xmlLang`. */
const camelCase = (name: string): string =>
  name.replace(/[-:]+(.)/g, (_, letter: string) => letter.toUpperCase());

/** Returns the React name of an attribute; aria-* and data-* keep their dashes. */
const attributeName = (name: string): string => {
  if (/^(?:aria|data)-/.test(name)) return name;
  return REACT_NAMES[name] ?? camelCase(name);
};

/** Splits a style attribute into properties, ignoring semicolons in brackets and quotes. */
const styleEntries = (style: string): [string, string][] =>
  (style.match(/(?:\([^)]*\)|"[^"]*"|'[^']*'|[^;])+/g) ?? []).flatMap(
    (part): [string, string][] => {
      const colon = part.indexOf(":");
      const name = part.slice(0, Math.max(colon, 0)).trim();
      const value = part.slice(colon + 1).trim();
      return name && value ? [[name, value]] : [];
    },
  );

/** Returns the key a CSS property has in a React style object. */
const styleName = (name: string): string => {
  if (name.startsWith("--")) return JSON.stringify(name);
  return camelCase(name.toLowerCase().replace(/^-ms-/, "ms-"));
};

/** Turns SVG markup into JSX that React accepts, optionally as a component. */
export const svgToJsx = (
  svg: string,
  options: SvgOptions,
): CodeResult<JsxResult> => {
  const parsed = parseXml(svg.trim());
  if (!parsed.ok) return parsed;
  const root = parsed.value.find(
    (node): node is XmlElement => node.type === "element",
  )!;
  if (root.name.replace(/^svg:/, "") !== "svg")
    return {
      ok: false,
      error: { message: `This is <${root.name}>, not <svg>`, line: 1 },
    };

  // Illustrator files define short names for addresses in the DOCTYPE.
  const entities = { ...ENTITIES };
  for (const node of parsed.value)
    if (node.type === "doctype")
      for (const [, name, , value] of node.raw.matchAll(
        /<!ENTITY\s+([\w:.-]+)\s+(["'])(.*?)\2/g,
      ))
        entities[name] = value;

  const colors = new Set<string>();
  const ids = new Set<string>();
  let removedCode = false;
  let removedImportant = false;
  let hasStyles = false;
  let keptSize = false;

  /** Replaces references such as &amp; and &#8377; with their characters. */
  const decode = (text: string): string =>
    text.replace(
      /&(?:#x([\da-f]+)|#(\d+)|([^;]+));/gi,
      (all, hex: string, decimal: string, name: string) => {
        if (name) return entities[name] ?? all;
        const code = hex ? parseInt(hex, 16) : Number(decimal);
        return code <= 0x10ffff ? String.fromCodePoint(code) : all;
      },
    );
  /** Swaps a colour for currentColor when that option is on. */
  const color = (name: string, value: string): string => {
    if (!options.currentColor || !COLOR_NAMES.has(name)) return value;
    if (!value || NOT_A_COLOR.test(value)) return value;
    colors.add(value.toLowerCase());
    return "currentColor";
  };

  /** Converts one attribute, or drops it by returning nothing. */
  const convert = ({ name, value: raw }: XmlAttribute): JsxAttribute[] => {
    const value = decode(raw);
    if (
      /^on/i.test(name) ||
      // Browsers ignore line breaks and tabs inside an address.
      /^javascript:/i.test(value.replace(/[\u0000-\u0020]/g, ""))
    ) {
      removedCode = true;
      return [];
    }
    if (name === "xmlns" || DROPPED_ATTRIBUTES.has(name)) return [];
    if (name === "xlink:href") return [{ name: "href", text: value }];
    // What is left with a prefix is private to a drawing program, except xml:lang and xlink:title.
    if (name.includes(":") && !/^(?:xml|xlink):/.test(name)) return [];
    if (name === "id") ids.add(value);
    if (name === "tabindex" && /^-?\d+$/.test(value))
      return [{ name: "tabIndex", code: value }];
    if (name === "style") {
      const entries = styleEntries(value).map(([property, setting]) => {
        const plain = setting.replace(/\s*!important\s*$/i, "");
        if (plain !== setting) removedImportant = true;
        return `${styleName(property)}: ${JSON.stringify(color(property, plain))}`;
      });
      return entries.length
        ? [{ name: "style", code: `{ ${entries.join(", ")} }` }]
        : [];
    }
    return [{ name: attributeName(name), text: color(name, value) }];
  };

  /** Converts the attributes of an element, keeping href when xlink:href says the same. */
  const convertAll = (element: XmlElement): JsxAttribute[] => {
    const hasHref = element.attributes.some(({ name }) => name === "href");
    return element.attributes
      .filter(({ name }) => !(hasHref && name === "xlink:href"))
      .flatMap((attribute) =>
        attribute.name === "xml:space" && TEXT_ELEMENTS.test(element.name)
          ? [{ name: "xmlSpace", text: attribute.value }]
          : convert(attribute),
      );
  };

  /** Prints an attribute, in curly brackets when quotes can't hold its value. */
  const printAttribute = ({ name, text = "", code }: JsxAttribute): string => {
    if (code !== undefined) return `${name}={${code}}`;
    return /["&\\\n\r\t]/.test(text)
      ? `${name}={${JSON.stringify(text)}}`
      : `${name}="${text}"`;
  };
  /** Prints text so that JSX keeps every space and special character. */
  const printText = (text: string): string =>
    /[{}<>&\n\r\t\\]|^\s|\s$/.test(text) ? `{${JSON.stringify(text)}}` : text;

  /** Lists the children worth keeping. */
  const visible = (element: XmlElement): XmlNode[] =>
    element.children.filter((child) => {
      if (child.type !== "element")
        return child.type === "text" || child.type === "cdata";
      if (child.name === "script") removedCode = true;
      return (
        !DROPPED_ELEMENTS.has(child.name) &&
        !child.name.replace(/^svg:/, "").includes(":")
      );
    });
  /** Returns the text of a leaf, without CDATA marks. */
  const leafText = (node: XmlNode): string => {
    if (node.type === "cdata") return node.raw.slice(9, -3);
    return node.type === "element" ? "" : decode(node.raw);
  };

  /** Prints an element at a depth; `inline` keeps everything on one line, for text. */
  const print = (
    element: XmlElement,
    depth: number,
    inline = false,
    extra: readonly string[] = [],
    attributes = convertAll(element),
  ): string => {
    const name = element.name.replace(/^svg:/, "");
    const pad = "  ".repeat(depth);
    const printed = [...attributes.map(printAttribute), ...extra];
    const oneLine = `<${name}${printed.map((item) => ` ${item}`).join("")}`;
    const start =
      inline || printed.length < 2 || (pad + oneLine).length + 3 <= LINE_LENGTH
        ? oneLine
        : `<${name}${printed.map((item) => `\n${pad}  ${item}`).join("")}\n${pad}`;
    /** Closes the start tag, which already ends in a line break when it was wrapped. */
    const close = (end: string) =>
      start === oneLine ? `${start}${end}` : `${start}${end.trim()}`;

    const children = visible(element);
    if (name === "style") {
      hasStyles = true;
      const css = children.map(leafText).join("").trim();
      return `${close(">")}{\`${css.replace(/[\\`]|\$\{/g, "\\$&")}\`}</${name}>`;
    }
    const hasText = children.some(
      (child) => child.type !== "element" && leafText(child).trim(),
    );
    const spaced =
      TEXT_ELEMENTS.test(name) &&
      children.some(
        (child, index) =>
          child.type !== "element" && index > 0 && index < children.length - 1,
      );
    if (inline || hasText || spaced)
      return `${close(">")}${children
        .map((child) =>
          child.type === "element"
            ? print(child, depth, true)
            : printText(
                hasText
                  ? leafText(child)
                  : leafText(child).replace(/\s+/g, " "),
              ),
        )
        .join("")}</${name}>`;
    const elements = children.filter(
      (child): child is XmlElement => child.type === "element",
    );
    return elements.length
      ? `${close(">")}\n${elements.map((child) => `${pad}  ${print(child, depth + 1)}`).join("\n")}\n${pad}</${name}>`
      : close(" />");
  };

  let attributes = convertAll(root);
  /** Reads a size in pixels from the root element. */
  const size = (name: string) =>
    readLength(attributes.find((item) => item.name === name)?.text);
  if (options.removeSize) {
    const [width, height] = [size("width"), size("height")];
    // Without a viewBox the drawing couldn't scale once its size is gone.
    const hasBox = attributes.some(({ name }) => name === "viewBox");
    if (width && height && !hasBox)
      attributes.push({
        name: "viewBox",
        text: `0 0 ${Number(width.toFixed(3))} ${Number(height.toFixed(3))}`,
      });
    if (hasBox || (width && height))
      attributes = attributes.filter(
        ({ name }) => name !== "width" && name !== "height",
      );
    else
      keptSize = attributes.some(
        ({ name }) => name === "width" || name === "height",
      );
  }
  if (options.currentColor && !attributes.some(({ name }) => name === "fill"))
    // Shapes without a fill are black by default, and inherit this instead.
    attributes.push({ name: "fill", text: "currentColor" });

  const component = options.output === "component";
  const body = print(
    root,
    component ? 1 : 0,
    false,
    component ? ["{...props}"] : [],
    attributes,
  );
  const name = componentName(options.name);
  const code = !component
    ? `${body}\n`
    : options.typescript
      ? `import type { SVGProps } from "react";\n\nconst ${name} = (props: SVGProps<SVGSVGElement>) => (\n  ${body}\n);\n\nexport default ${name};\n`
      : `const ${name} = (props) => (\n  ${body}\n);\n\nexport default ${name};\n`;

  return {
    ok: true,
    value: {
      code,
      notes: [
        ...(removedCode ? ["Scripts and event handlers were removed."] : []),
        ...(removedImportant
          ? ["React ignores !important in style objects, so it was removed."]
          : []),
        ...(colors.size > 1
          ? [
              `${colors.size} different colours became currentColor. Turn that off to keep them.`,
            ]
          : []),
        ...(options.currentColor && hasStyles
          ? ["Colours inside <style> were not changed."]
          : []),
        ...(keptSize
          ? [
              "The size was kept. This SVG has no viewBox and no size in fixed units to make one from.",
            ]
          : []),
        ...(ids.size
          ? [
              `This SVG has IDs (${[...ids].slice(0, 3).join(", ")}${ids.size > 3 ? "…" : ""}). Make them unique if several SVGs on a page use the same ones.`,
            ]
          : []),
      ],
    },
  };
};

/** Turns any text into a component name, e.g. `arrow-left.svg` into `ArrowLeft`. */
export const componentName = (text: string): string => {
  const name = text
    .replace(/\.svg$/i, "")
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
  if (!name) return "Icon";
  return /^\p{Lu}/u.test(name) ? name : `Icon${name}`;
};
