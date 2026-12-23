import { addAfter, addFirst, addTo } from "./dom";
import {
  MARKS,
  PAGE_MARK,
  TOTAL_MARK,
  type Prepared,
  type Variant,
} from "./prepare";

/** Set on the second part of a paragraph that goes on from the page before. */
export const REST = "is-rest";

/** Smallest overflow that counts, in pixels. */
const SLACK = 1;

/** Finds the place in a paragraph where the first line starts that no longer fits. */
const findLineBreak = (paragraph: Element, limit: number) => {
  const { ownerDocument: document } = paragraph;
  const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  /** Measures one letter. */
  const measure = (node: Node, at: number): DOMRect => {
    range.setStart(node, at);
    range.setEnd(node, at + 1);
    return range.getBoundingClientRect();
  };
  /** Finds the first letter in reading order for which something is true from there on. */
  const search = (test: (box: DOMRect) => boolean) => {
    walker.currentNode = paragraph;
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      const { length } = node;
      if (!length || !test(measure(node, length - 1))) continue;
      let [low, high] = [0, length - 1];
      while (low < high) {
        const middle = (low + high) >> 1;
        if (test(measure(node, middle))) high = middle;
        else low = middle + 1;
      }
      return { node, at: low, box: measure(node, low) };
    }
    return undefined;
  };
  const over = search(({ bottom, height }) => height > 0 && bottom > limit);
  if (!over) return undefined;
  // Smaller letters earlier in the same line may still have fitted.
  return search(
    ({ top, bottom, height }) =>
      height > 0 && (top + bottom) / 2 >= over.box.top,
  );
};

/** Cuts a paragraph where a page ends and gives the part for the next page. */
const splitParagraph = (
  paragraph: HTMLElement,
  limit: number,
): HTMLElement | undefined => {
  let place = findLineBreak(paragraph, limit);
  if (!place) return undefined;
  const { top, bottom } = paragraph.getBoundingClientRect();
  // A single line alone on the next page takes the one before it along.
  if (bottom - place.box.top < place.box.height * 1.9)
    place =
      findLineBreak(paragraph, place.box.top - place.box.height * 0.6) ?? place;
  const { height } = place.box;
  // The same goes for a first line at the end of a page.
  if (place.box.top - top < height * 1.5) return undefined;
  const range = paragraph.ownerDocument.createRange();
  range.setStart(place.node, place.at);
  range.setEndAfter(paragraph.lastChild!);
  const rest = paragraph.cloneNode() as HTMLElement;
  addTo(rest, [range.extractContents()]);
  rest.classList.add(REST);
  rest.style.textIndent = "0";
  rest.style.marginTop = "0";
  rest.removeAttribute("id");
  if (getComputedStyle(paragraph).textAlign === "justify")
    paragraph.style.textAlignLast = "justify";
  return rest;
};

/** Room in pixels that a row needs above the end of a page to be worth cutting. */
const ROW_ROOM = 80;

/** Height in pixels from which a row is cut instead of moved. */
const TALL_ROW = 240;

/** Finds the cell of a row that starts at a column, hidden ones included. */
const cellAt = (row: HTMLTableRowElement, column: number) => {
  let at = 0;
  for (const cell of row.cells) {
    if (at === column) return cell;
    at += cell.colSpan;
  }
  return undefined;
};

/** Ends cells that span several rows at a cut, and lets them go on in the row that comes after it. */
const cutSpans = (
  rows: readonly HTMLTableRowElement[],
  cut: number,
  next: HTMLTableRowElement,
  kept: number,
): void => {
  for (const [index, row] of rows.slice(0, kept).entries()) {
    let column = 0;
    for (const cell of row.cells) {
      const end = index + cell.rowSpan;
      if (cell.style.display !== "none" && end > kept) {
        const below = cellAt(next, column);
        if (below) {
          below.style.display = "";
          below.rowSpan = end - cut;
        }
        cell.rowSpan = kept - index;
      }
      column += cell.colSpan;
    }
  }
};

/** Cuts through a row, cell by cell, and gives the part for the next page. */
const splitRow = (
  row: HTMLTableRowElement,
  limit: number,
  isTop: boolean,
): HTMLTableRowElement | undefined => {
  const rest = row.cloneNode() as HTMLTableRowElement;
  let moved = 0;
  for (const cell of row.cells) {
    const part = cell.cloneNode() as HTMLElement;
    if (cell.style.display !== "none") {
      const nodes = takeRest(cell, limit, isTop);
      moved += nodes.length;
      addTo(part, nodes);
    }
    addTo(rest, [part]);
  }
  return moved ? rest : undefined;
};

/** Cuts a table where a page ends and gives the part for the next page, with the header rows repeated. */
const splitTable = (
  table: HTMLTableElement,
  limit: number,
  isTop: boolean,
): HTMLTableElement | undefined => {
  const rows = [...table.rows].filter((row) => row.closest("table") === table);
  const { top } = table.getBoundingClientRect();
  const room = limit - top;
  const heads = rows.findIndex((row) => !row.hasAttribute("data-head"));
  // Header rows that fill the page would leave no space for the rest.
  const start =
    heads > 0 && rows[heads].getBoundingClientRect().top - top < room / 2
      ? heads
      : 0;
  const cut = rows.findIndex(
    (row) => row.getBoundingClientRect().bottom > limit,
  );
  if (cut < 0) return undefined;
  const row = rows[cut];
  const box = row.getBoundingClientRect();
  const isAlone = cut <= start;
  // Short rows move as a whole, tall ones are cut like in Word.
  const isTall = box.height > TALL_ROW;
  const part =
    limit - box.top > ROW_ROOM && (isTall || (isAlone && isTop))
      ? splitRow(row, limit, isAlone && isTop)
      : undefined;
  let moving: HTMLTableRowElement[];
  if (part) {
    cutSpans(rows, cut, part, cut + 1);
    moving = [part, ...rows.slice(cut + 1)];
  } else {
    // A row that can't be cut and is larger than a page stays, or it would never find a place.
    const from = isAlone && isTop ? cut + 1 : cut;
    if ((isAlone && !isTop) || from >= rows.length) return undefined;
    cutSpans(rows, from, rows[from], from);
    moving = rows.slice(from);
  }
  const rest = table.cloneNode() as HTMLTableElement;
  const widths = table.querySelector(":scope > colgroup");
  if (widths) addTo(rest, [widths.cloneNode(true)]);
  addTo(rest, [
    ...rows.slice(0, start).map((head) => head.cloneNode(true)),
    ...moving,
  ]);
  return rest;
};

/** Counts how many blocks fit into text columns, which level themselves out again for each number. */
const countInColumns = (
  article: HTMLElement,
  blocks: readonly HTMLElement[],
  limit: number,
): number => {
  let [low, high] = [0, blocks.length];
  const shown = blocks.map(({ style }) => style.display);
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    blocks.forEach((block, index) => {
      block.style.display = index < middle ? shown[index] : "none";
    });
    if (article.getBoundingClientRect().bottom <= limit) low = middle;
    else high = middle - 1;
  }
  blocks.forEach((block, index) => {
    block.style.display = shown[index];
  });
  return low;
};

/** Decides which blocks of an article or a table cell go to the next page, cutting the one that lies across the end if possible. */
const takeRest = (
  article: HTMLElement,
  limit: number,
  isTop: boolean,
): Node[] => {
  const blocks = [...article.children] as HTMLElement[];
  const isInColumns = Number(getComputedStyle(article).columnCount) > 1;
  let cut = isInColumns
    ? countInColumns(article, blocks, limit)
    : blocks.findIndex((block) => block.getBoundingClientRect().bottom > limit);
  if (cut < 0 || cut >= blocks.length) return [];
  const block = blocks[cut];
  if (!isInColumns) {
    const rest =
      block.tagName === "P"
        ? splitParagraph(block, limit)
        : block instanceof HTMLTableElement
          ? splitTable(block, limit, isTop && cut === 0)
          : undefined;
    if (rest) return [rest, ...blocks.slice(cut + 1)];
  }
  // A heading goes along with the text below it.
  const wanted = cut;
  while (cut > 0 && blocks[cut - 1].hasAttribute("data-keep")) cut -= 1;
  if (cut === 0 && isTop) cut = wanted;
  // What is larger than a whole page stays, or it would never find a place.
  if (cut === 0 && isTop) cut = 1;
  return blocks.slice(cut);
};

/** Reads and removes the bookmarks that `prepareWord` left. */
const readMarks = (root: Element): void => {
  for (const mark of root.querySelectorAll(`[id="${MARKS.head}"]`)) {
    mark.closest("tr")?.setAttribute("data-head", "");
    mark.remove();
  }
  for (const mark of root.querySelectorAll(`[id="${MARKS.keep}"]`)) {
    mark.closest("p")?.setAttribute("data-keep", "");
    mark.remove();
  }
};

/** Gives the number of the section that starts after the text of a page, if one ends there. */
const nextSection = (page: Element): number | undefined => {
  const mark = [...page.querySelectorAll(`[id^="${MARKS.end}"]`)].at(-1);
  return mark ? Number(mark.id.slice(MARKS.end.length)) + 1 : undefined;
};

/** Moves sections that go on without a new page onto the page of the section before. */
const joinSections = (
  drawn: readonly HTMLElement[],
  sections: Prepared["sections"],
): HTMLElement[] => {
  const pages: HTMLElement[] = [];
  for (const page of drawn) {
    const last = pages.at(-1);
    const section = last && nextSection(last);
    const [own, old] = [page, last].map(
      (element) => element && getComputedStyle(element),
    );
    if (
      !last ||
      section === undefined ||
      !sections[section]?.isContinuous ||
      own?.width !== old?.width ||
      own?.minHeight !== old?.minHeight
    ) {
      pages.push(page);
      continue;
    }
    for (const article of page.querySelectorAll<HTMLElement>(
      ":scope > article",
    )) {
      for (const side of ["Left", "Right"] as const) {
        const more =
          parseFloat(own?.[`padding${side}`] ?? "0") -
          parseFloat(old?.[`padding${side}`] ?? "0");
        if (more) article.style[`margin${side}`] = `${more}px`;
      }
      addTo(last, [article]);
    }
    page.remove();
  }
  return pages;
};

/** Writes a page number the way the section wants it. */
export const writeNumber = (value: number, format = "decimal"): string => {
  if (/roman/i.test(format) && value > 0 && value < 4000) {
    const steps = [
      [1000, "m"],
      [900, "cm"],
      [500, "d"],
      [400, "cd"],
      [100, "c"],
      [90, "xc"],
      [50, "l"],
      [40, "xl"],
      [10, "x"],
      [9, "ix"],
      [5, "v"],
      [4, "iv"],
      [1, "i"],
    ] as const;
    let [left, text] = [value, ""];
    for (const [size, letters] of steps)
      while (left >= size) {
        text += letters;
        left -= size;
      }
    return format.startsWith("upper") ? text.toUpperCase() : text;
  }
  if (/letter/i.test(format) && value > 0) {
    const letter = String.fromCharCode(97 + ((value - 1) % 26));
    const text = letter.repeat(Math.ceil(value / 26));
    return format.startsWith("upper") ? text.toUpperCase() : text;
  }
  return String(value);
};

/** Puts page numbers where their marks are. */
const fillNumbers = (page: Element, number: string, total: string): void => {
  const walker = page.ownerDocument.createTreeWalker(
    page,
    NodeFilter.SHOW_TEXT,
  );
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    if (text.data.includes(PAGE_MARK) || text.data.includes(TOTAL_MARK))
      text.data = text.data
        .replaceAll(PAGE_MARK, number)
        .replaceAll(TOTAL_MARK, total);
  }
};

/**
 * Spreads a drawn document over pages of a fixed height, so that the preview is what gets printed.
 * The document has to be on the page, at its real size, for this to measure it.
 */
export const paginate = async (
  wrapper: HTMLElement,
  {
    sections,
    stubs,
    hasEvenPages,
  }: Pick<Prepared, "sections" | "stubs" | "hasEvenPages">,
  {
    report,
    signal,
  }: { report?: (pages: number) => void; signal?: AbortSignal } = {},
): Promise<HTMLElement[]> => {
  readMarks(wrapper);
  const drawn = [...wrapper.querySelectorAll<HTMLElement>(":scope > section")];
  const spare = stubs.length ? drawn.splice(-stubs.length) : [];
  wrapper.querySelector(`[id="${MARKS.last}"]`)?.closest("p")?.remove();
  const edges = new Map<string, HTMLElement>();
  spare.forEach((page, index) => {
    const { section, variant } = stubs[index];
    for (const kind of ["header", "footer"])
      for (const edge of page.querySelectorAll<HTMLElement>(`:scope > ${kind}`))
        edges.set(`${kind} ${section} ${variant}`, edge);
    // Endnotes come after the very last page, which is one of these.
    const notes = page.querySelector(":scope > ol");
    const end = drawn.at(-1);
    if (notes && end) addTo(end, [notes]);
    page.remove();
  });
  // Notes flow with the text, at the end of the part they belong to.
  for (const page of drawn)
    for (const notes of page.querySelectorAll(":scope > ol")) {
      const article = page.ownerDocument.createElement("article");
      article.className = "notes";
      addTo(article, notes.children);
      notes.replaceWith(article);
    }

  let section = 0;
  let before = -1;
  let number = 0;
  const pages: { page: HTMLElement; number: string }[] = [];
  for (const first of joinSections(drawn, sections)) {
    let page: HTMLElement | undefined = first;
    while (page) {
      signal?.throwIfAborted();
      const isNew = section !== before;
      const own = sections[section];
      number = isNew && own?.start !== undefined ? own.start : number + 1;
      const variant: Variant =
        isNew && own?.hasTitlePage && !own.isContinuous
          ? "first"
          : hasEvenPages && number % 2 === 0
            ? "even"
            : "default";
      const header = edges.get(`header ${section} ${variant}`);
      const footer = edges.get(`footer ${section} ${variant}`);
      if (header) addFirst(page, header.cloneNode(true));
      if (footer) addTo(page, [footer.cloneNode(true)]);
      before = section;

      const height = parseFloat(getComputedStyle(page).minHeight);
      const box = page.getBoundingClientRect();
      const articles = [
        ...page.querySelectorAll<HTMLElement>(":scope > article"),
      ];
      let next: HTMLElement | undefined;
      if (height && articles.length && box.height > height + SLACK) {
        // Below the text there is the lower edge, which a tall footer makes larger.
        const edge =
          box.bottom - articles.at(-1)!.getBoundingClientRect().bottom;
        const limit = box.top + height - edge + SLACK;
        const at = articles.findIndex(
          (article) => article.getBoundingClientRect().bottom > limit,
        );
        const rest = at < 0 ? [] : takeRest(articles[at], limit, at === 0);
        if (rest.length || (at >= 0 && at < articles.length - 1)) {
          next = page.cloneNode() as HTMLElement;
          const article = articles[at].cloneNode() as HTMLElement;
          addTo(article, rest);
          addTo(next, [
            ...(rest.length ? [article] : []),
            ...articles.slice(at + 1),
          ]);
          addAfter(page, next);
          if (!articles[at].childElementCount && articles.length > 1)
            articles[at].remove();
        }
      }
      // Space after the last paragraph may reach over the end, as in Word.
      const end = articles.at(-1)?.isConnected
        ? articles.at(-1)?.lastElementChild
        : undefined;
      if (end instanceof HTMLElement && page.offsetHeight > height + SLACK)
        end.style.marginBottom = "0";
      if (height) {
        page.style.height = `${height}px`;
        page.style.overflow = "hidden";
      }
      section = nextSection(page) ?? section;
      for (const mark of page.querySelectorAll(`[id^="${MARKS.end}"]`))
        mark.remove();
      pages.push({ page, number: writeNumber(number, own?.format) });
      page = next;
      if (pages.length % 10 === 0) {
        report?.(pages.length);
        // Lets the browser breathe, so that Cancel works.
        await new Promise((resolve) => setTimeout(resolve));
      }
    }
  }
  for (const { page, number: own } of pages)
    fillNumbers(page, own, String(pages.length));
  return pages.map(({ page }) => page);
};
