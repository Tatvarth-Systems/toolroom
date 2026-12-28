import { openOffice } from "@/tools/files/_kit/office";
import { textOf, type XmlNode } from "@/tools/files/_kit/xml";

/** Reads the text of a Word file, a line for each paragraph. */
export const readWord = async (file: Blob): Promise<string> => {
  const office = await openOffice(file);
  if (office.kind !== "word") throw new Error("Not a Word file");
  const lines: string[] = [];
  let line = "";
  /** Goes through the document in reading order. */
  const visit = (node: XmlNode) => {
    // Word keeps text boxes twice, the second time for old versions.
    if (node.name === "Fallback" || node.name === "del") return;
    if (node.name === "t") line += textOf(node);
    else if (node.name === "tab") line += " ";
    else if (node.name === "br" || node.name === "cr") line += "\n";
    else {
      for (const child of node.children)
        if (typeof child !== "string") visit(child);
      if (node.name === "p") {
        lines.push(line);
        line = "";
      }
    }
  };
  const headers = office
    .relations(office.main)
    .filter(({ type, outside }) => type === "header" && !outside);
  for (const { target } of headers) visit(await office.readXml(target));
  visit(await office.readXml(office.main));
  return [...new Set(lines.join("\n").split(/\n{3,}/))].join("\n\n").trim();
};

/** Reads the text of a PDF in reading order. */
const readPdf = async (file: File): Promise<string> => {
  const [{ openForViewing }, { readPageText }, { writeText }] =
    await Promise.all([
      import("@/tools/pdf/_kit/viewer"),
      import("@/tools/pdf/_kit/read-text"),
      import("@/tools/pdf/pdf-to-text/logic"),
    ]);
  const opened = await openForViewing(file);
  if (opened.state === "locked")
    throw new Error(
      "This PDF needs a password. Hiring software can't open it either, so save it without one.",
    );
  if (opened.state === "failed") throw new Error(opened.message);
  try {
    const pages = [];
    // A resume has a few pages; a book opened by mistake shouldn't block the browser.
    for (let page = 0; page < Math.min(opened.sizes.length, 10); page += 1)
      pages.push({ page, text: await readPageText(opened.document, page, {}) });
    return writeText(pages, {
      style: "lines",
      dropRepeats: false,
      between: "none",
    });
  } finally {
    void opened.document.loadingTask.destroy();
  }
};

/** Reads the text of a resume from PDF, Word or a text file. */
export const readResume = async (file: File): Promise<string> => {
  const start = new TextDecoder("latin1").decode(
    await file.slice(0, 1024).arrayBuffer(),
  );
  if (start.includes("%PDF-")) return readPdf(file);
  if (start.startsWith("PK")) return readWord(file);
  if (/\.(?:txt|md|text)$/i.test(file.name)) return file.text();
  throw new Error(
    /\.doc$/i.test(file.name)
      ? "This is an old Word file. Open it in Word and save it as .docx or PDF."
      : "Open a PDF, a Word file (.docx) or a text file.",
  );
};
