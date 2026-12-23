import {
  PDFArray,
  type PDFDict,
  type PDFPage,
  type PDFRef,
} from "@cantoo/pdf-lib";

import { readCode, type Matrix } from "./content-code";
import { readPageCode } from "./page-code";
import { write } from "./page-form";
import { name, readDict, type PageNode } from "./structure";

/** Counts how many saved states the code of a page leaves open. Those would move whatever is drawn after it. */
const countOpen = (node: PageNode): number => {
  let depth = 0;
  try {
    readCode(readPageCode(node), ({ operator }) => {
      if (operator === "q") depth += 1;
      else if (operator === "Q") depth = Math.max(0, depth - 1);
    });
  } catch {
    // Code that can't be read is left as it is.
  }
  return depth;
};

/** Copies a dictionary of a page, so that a change doesn't reach other pages that share it. */
const ownDict = (page: PDFPage, parent: PDFDict, key: string): PDFDict => {
  const own =
    readDict(parent, key)?.clone() ?? (page.doc.context.obj({}) as PDFDict);
  parent.set(name(key), own);
  return own;
};

/** Pages whose own code is closed off already. */
const closed = new WeakSet<PDFPage>();

/** Shows forms on a page, above what it draws itself or below it. */
export const paintForms = (
  node: PageNode,
  forms: readonly { ref: PDFRef; matrix: Matrix }[],
  {
    under = false,
    wrap = (code) => code,
  }: {
    under?: boolean;
    /** Adds code around that of the forms. */
    wrap?: (code: string) => string;
  } = {},
): void => {
  if (!forms.length) return;
  const { page } = node;
  const { context } = page.doc;
  const objects = ownDict(
    page,
    ownDict(page, page.node, "Resources"),
    "XObject",
  );
  let count = 0;
  const code = forms.map(({ ref, matrix }) => {
    while (objects.has(name(`Mark${count}`))) count += 1;
    objects.set(name(`Mark${count}`), ref);
    return `q ${write(...matrix)} cm /Mark${count} Do Q`;
  });
  const stream = context.register(context.flateStream(wrap(code.join("\n"))));

  const old = page.node.get(name("Contents"));
  const target = old && context.lookup(old);
  const parts =
    target instanceof PDFArray ? target.asArray() : old ? [old] : [];
  const list = PDFArray.withContext(context);
  if (under) [stream, ...parts].forEach((part) => list.push(part));
  else {
    if (!closed.has(page)) {
      closed.add(page);
      const closing = "Q ".repeat(countOpen(node) + 1);
      list.push(context.register(context.stream("q")));
      parts.push(context.register(context.stream(closing)));
    }
    [...parts, stream].forEach((part) => list.push(part));
  }
  page.node.set(name("Contents"), list);
};
