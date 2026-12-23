import { Problem } from "../_kit/problems";
import {
  findAll,
  findPath,
  removeAll,
  walkXml,
  type XmlNode,
} from "../_kit/xml";

/** Elements that note what formatting was before. */
const EARLIER =
  /^(rPrChange|pPrChange|sectPrChange|tblPrChange|tblGridChange|trPrChange|tcPrChange|tblPrExChange|numberingChange)$/;
/** Marks around moved text. */
const MOVES =
  /^(moveFromRangeStart|moveFromRangeEnd|moveToRangeStart|moveToRangeEnd|customXml(Ins|Del|MoveFrom|MoveTo)Range(Start|End))$/;
const ADDED = /^(ins|moveTo)$/;
const GONE = /^(del|moveFrom)$/;

/** Elements in which "ins" and "del" are marks and don't hold text. */
const HOLDERS = /^(rPr|trPr|numPr)$/;

/** Tells whether an element notes a tracked change. */
export const isChange = ({ name }: XmlNode): boolean =>
  EARLIER.test(name) ||
  ADDED.test(name) ||
  GONE.test(name) ||
  /^cell(Ins|Del|Merge)$/.test(name);

/** Tells whether the mark at the end of a paragraph was deleted, so that it joins the next one. */
const losesEnd = (node: XmlNode): boolean => {
  const mark = findPath(node, "pPr", "rPr");
  // A section ends here, and its page layout has to stay.
  if (findPath(node, "pPr", "sectPr")) return false;
  return Boolean(findPath(mark, "del") ?? findPath(mark, "moveFrom"));
};

/** Whether a child is an element with this name. */
const isElement = (child: XmlNode | string, name: string): child is XmlNode =>
  typeof child !== "string" && child.name === name;

/** Marks that may stand between two paragraphs. */
const MARKS = /^(bookmark|comment|perm|proofErr)/;

/** Joins paragraphs whose end was deleted with the ones after them. */
const joinParagraphs = (parent: XmlNode): void => {
  const { children } = parent;
  for (let index = 0; index < children.length; index += 1) {
    const child = children[index];
    if (!isElement(child, "p") || !losesEnd(child)) continue;
    const after = children.findIndex(
      (one, place) =>
        place > index && typeof one !== "string" && !MARKS.test(one.name),
    );
    const next = children[after];
    // Before a table or at the end of a cell, the paragraph has to stay.
    if (after < 0 || !isElement(next, "p")) continue;
    // An empty paragraph can be written as <w:p/>, which has no room for text.
    if (!next.close) {
      next.close = child.close;
      next.open = next.open.replace(/\s*\/>$/, ">");
    }
    const start = next.children.findIndex((one) => isElement(one, "pPr")) + 1;
    next.children.splice(
      start,
      0,
      ...child.children.filter((one) => !isElement(one, "pPr")),
    );
    children.splice(index, 1);
    index -= 1;
  }
};

/** Accepts all tracked changes, so that only the current text is left. */
export const acceptChanges = (root: XmlNode): void => {
  if (
    ["cellIns", "cellDel", "cellMerge"].some(
      (name) => findAll(root, name).length,
    )
  )
    throw new Problem(
      "Cells of a table were added, deleted or merged as tracked changes. Accept the changes in Word, or keep them here.",
    );
  // Rows that were deleted, and tables that have no rows left.
  removeAll(root, (node) => {
    const row = node.name === "tr" && findPath(node, "trPr");
    return Boolean(row && findPath(row, "del"));
  });
  removeAll(root, (node) => node.name === "tbl" && !findAll(node, "tr").length);
  /** Whether an element is a mark in formatting, as opposed to one around text. */
  const isMark = (parent: XmlNode) => HOLDERS.test(parent.name);
  removeAll(root, ({ name }) => EARLIER.test(name) || MOVES.test(name));
  // Text that is gone, but not yet the marks that say which paragraphs end no more.
  walkXml({ ...root, children: [root] }, (node) => {
    if (!isMark(node))
      node.children = node.children.filter(
        (child) => typeof child === "string" || !GONE.test(child.name),
      );
  });
  walkXml({ ...root, children: [root] }, joinParagraphs);
  /** Leaves the marks out and takes the wrapping off text that was added. */
  const unwrap = (node: XmlNode): void => {
    node.children = node.children.flatMap((child) => {
      if (typeof child === "string") return [child];
      unwrap(child);
      if (isMark(node) && isChange(child)) return [];
      return ADDED.test(child.name) ? child.children : [child];
    });
  };
  unwrap(root);
};
