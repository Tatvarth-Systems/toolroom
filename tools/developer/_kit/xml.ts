import { failureAt, type CodeResult } from "./code-result";

export type XmlAttribute = { name: string; value: string; quote: string };

export type XmlElement = {
  type: "element";
  name: string;
  attributes: XmlAttribute[];
  children: XmlNode[];
  /** Written as `<a/>` rather than `<a></a>`. */
  selfClosing: boolean;
};

/** Anything that isn't an element, kept exactly as it was written. */
export type XmlLeaf = {
  type: "text" | "comment" | "cdata" | "instruction" | "doctype";
  raw: string;
};

export type XmlNode = XmlElement | XmlLeaf;

/** Deeper documents than this would overflow the stack when they are written out. */
const MAX_DEPTH = 1000;
const NAME = /[\p{L}_:][\p{L}\p{M}\p{N}_:.·-]*/uy;
const SPACE = /[ \t\r\n]*/y;
/** Characters that XML never allows, not even as a number. */
const FORBIDDEN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/;
const REFERENCE = /&(?:#\d+|#x[\da-f]+|[\p{L}_:][\p{L}\p{N}_:.-]*);/iuy;
const BUILT_IN = new Set(["&lt;", "&gt;", "&amp;", "&quot;", "&apos;"]);

/** Tells whether a reference such as &#8377; stands for a character that XML allows. */
const isAllowed = (reference: string): boolean => {
  const [, hex, digits] = /^&#(x?)([\da-f]+);$/i.exec(reference)!;
  const code = parseInt(digits, hex ? 16 : 10);
  return (
    code <= 0x10ffff &&
    !(code >= 0xd800 && code <= 0xdfff) &&
    !FORBIDDEN.test(String.fromCodePoint(code))
  );
};

/** Returns the end of a DOCTYPE, whose square brackets may hold declarations of their own, or -1. */
const doctypeEnd = (text: string, start: number): number => {
  let inside = false;
  for (let i = start; i < text.length; i++) {
    const char = text[i];
    if (text.startsWith("<!--", i)) {
      const end = text.indexOf("-->", i);
      if (end < 0) return -1;
      i = end + 2;
    } else if (char === '"' || char === "'") {
      i = text.indexOf(char, i + 1);
      if (i < 0) return -1;
    } else if (char === "[") inside = true;
    else if (char === "]") inside = false;
    else if (char === ">" && !inside) return i + 1;
  }
  return -1;
};

/** Reads XML into a tree that keeps comments, CDATA and text exactly, or says what is wrong and where. */
export const parseXml = (text: string): CodeResult<XmlNode[]> => {
  const root: XmlNode[] = [];
  const open: { element: XmlElement; at: number }[] = [];
  let hasRoot = false;
  let hasDoctype = false;
  let i = text.startsWith("\uFEFF") ? 1 : 0;
  const first = i;

  /** Reports a problem at a place in the input. */
  const fail = (message: string, at = i) => failureAt(text, at, message);
  /** Adds a node to the element that is open, or to the document. */
  const add = (node: XmlNode) =>
    (open.at(-1)?.element.children ?? root).push(node);
  /** Matches a sticky pattern at a position. */
  const match = (pattern: RegExp, at: number): string => {
    pattern.lastIndex = at;
    return pattern.exec(text)?.[0] ?? "";
  };
  /** Finds an & that doesn't start a valid reference, and says how to fix it. */
  const badReference = (from: number, to: number) => {
    for (
      let at = text.indexOf("&", from);
      at >= 0 && at < to;
      at = text.indexOf("&", at + 1)
    ) {
      const reference = match(REFERENCE, at);
      if (!reference)
        return fail('A plain "&" must be written as &amp; in XML', at);
      if (reference[1] === "#" && !isAllowed(reference))
        return fail(
          `${reference} stands for a character XML doesn't allow`,
          at,
        );
      if (reference[1] !== "#" && !BUILT_IN.has(reference) && !hasDoctype)
        return fail(
          reference === "&nbsp;"
            ? "&nbsp; isn't defined in XML. Use &#160; instead"
            : `${reference} isn't defined in XML`,
          at,
        );
    }
  };

  const forbidden = text.search(FORBIDDEN);
  if (forbidden >= 0)
    return fail(
      `XML doesn't allow the invisible character U+${text.charCodeAt(forbidden).toString(16).toUpperCase().padStart(4, "0")}`,
      forbidden,
    );

  while (i < text.length) {
    if (text[i] !== "<") {
      const next = text.indexOf("<", i);
      const end = next < 0 ? text.length : next;
      const raw = text.slice(i, end);
      if (!open.length && /[^ \t\r\n]/.test(raw))
        return fail(
          hasRoot
            ? "There is text after the end of the root element"
            : "XML must start with a tag",
          i + raw.search(/[^ \t\r\n]/),
        );
      const marks = raw.indexOf("]]>");
      if (marks >= 0)
        return fail('"]]>" must be written as ]]&gt; in text', i + marks);
      const bad = badReference(i, end);
      if (bad) return bad;
      if (open.length) add({ type: "text", raw });
      i = end;
      continue;
    }

    if (text.startsWith("<!--", i)) {
      const end = text.indexOf("-->", i + 4);
      if (end < 0) return fail("This comment is never closed with -->");
      const dashes = text.indexOf("--", i + 4);
      if (dashes < end)
        return fail('A comment can\'t contain "--" in XML', dashes);
      add({ type: "comment", raw: text.slice(i, end + 3) });
      i = end + 3;
    } else if (text.startsWith("<![CDATA[", i)) {
      const end = text.indexOf("]]>", i);
      if (end < 0) return fail("This CDATA section is never closed with ]]>");
      if (!open.length) return fail("CDATA must be inside an element");
      add({ type: "cdata", raw: text.slice(i, end + 3) });
      i = end + 3;
    } else if (text.startsWith("<?", i)) {
      const end = text.indexOf("?>", i);
      if (end < 0) return fail("This instruction is never closed with ?>");
      if (/^<\?xml\s/i.test(text.slice(i, i + 6)) && i !== first)
        return fail(
          "The <?xml …?> line must be the very first thing in the file",
        );
      if (!match(NAME, i + 2))
        return fail("An instruction needs a name directly after <?");
      if (/^<\?xml\s*\?>/.test(text.slice(i, end + 2)))
        return fail(
          'The <?xml …?> line needs a version, such as version="1.0"',
        );
      add({ type: "instruction", raw: text.slice(i, end + 2) });
      i = end + 2;
    } else if (/^<!doctype/i.test(text.slice(i, i + 9))) {
      const end = doctypeEnd(text, i + 9);
      if (end < 0) return fail("This DOCTYPE is never closed with >");
      if (hasDoctype) return fail("XML can have only one DOCTYPE");
      if (hasRoot || open.length)
        return fail("The DOCTYPE must come before the root element");
      hasDoctype = true;
      add({ type: "doctype", raw: text.slice(i, end) });
      i = end;
    } else if (text[i + 1] === "/") {
      const name = match(NAME, i + 2);
      const end =
        i + 2 + name.length + match(SPACE, i + 2 + name.length).length;
      const current = open.at(-1);
      if (!current)
        return fail(`</${name}> closes a tag that was never opened`);
      if (name !== current.element.name)
        return fail(
          `Expected </${current.element.name}>, found </${name}>. <${current.element.name}> was opened on line ${text.slice(0, current.at).split("\n").length}`,
        );
      if (text[end] !== ">") return fail(`</${name} is missing its >`);
      open.pop();
      i = end + 1;
    } else {
      const at = i;
      const name = match(NAME, i + 1);
      if (!name) return fail('A plain "<" must be written as &lt; in XML');
      if (!open.length && hasRoot)
        return fail(
          `XML can have only one root element, and <${name}> is a second one`,
        );
      const element: XmlElement = {
        type: "element",
        name,
        attributes: [],
        children: [],
        selfClosing: false,
      };
      i += 1 + name.length;
      for (;;) {
        const gap = match(SPACE, i).length;
        i += gap;
        if (i >= text.length) return fail(`<${name}> is missing its >`, at);
        if (text[i] === ">" || text.startsWith("/>", i)) break;
        const attribute = match(NAME, i);
        if (!attribute)
          return fail(`Unexpected "${text[i]}" inside the <${name}> tag`);
        if (!gap)
          return fail(`Add a space before the attribute "${attribute}"`);
        if (element.attributes.some((item) => item.name === attribute))
          return fail(`<${name}> has the attribute "${attribute}" twice`);
        const start = i;
        i += attribute.length;
        i += match(SPACE, i).length;
        if (text[i] !== "=")
          return fail(
            `The attribute "${attribute}" needs a value, such as ${attribute}="${attribute}"`,
            start,
          );
        i += 1;
        i += match(SPACE, i).length;
        const quote = text[i];
        if (quote !== '"' && quote !== "'")
          return fail(`The value of "${attribute}" must be in quotes`);
        const end = text.indexOf(quote, i + 1);
        if (end < 0)
          return fail(`The value of "${attribute}" is missing its end quote`);
        const value = text.slice(i + 1, end);
        if (value.includes("<"))
          return fail(
            `"<" isn't allowed in an attribute value. Check that "${attribute}" has its end quote, or write &lt;`,
            i + 1 + value.indexOf("<"),
          );
        const bad = badReference(i, end);
        if (bad) return bad;
        element.attributes.push({ name: attribute, value, quote });
        i = end + 1;
      }
      element.selfClosing = text[i] === "/";
      i += element.selfClosing ? 2 : 1;
      add(element);
      hasRoot = true;
      if (!element.selfClosing) open.push({ element, at });
      if (open.length > MAX_DEPTH)
        return fail(`Tags are nested more than ${MAX_DEPTH} levels deep`, at);
    }
  }

  const unclosed = open.at(-1);
  if (unclosed)
    return fail(`<${unclosed.element.name}> is never closed`, unclosed.at);
  if (!hasRoot) return fail("There is no element in this XML", text.length);
  return { ok: true, value: root };
};
