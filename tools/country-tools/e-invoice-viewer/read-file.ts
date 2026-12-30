import { decodeXml, readInvoice, type ReadResult } from "../_einvoice/read";

/** An invoice that was opened, with the XML it came from. */
export type OpenedFile =
  | (Extract<ReadResult, { ok: true }> & { xml: string; fromPdf: boolean })
  | Extract<ReadResult, { ok: false }>;

/** Largest file that is opened; real e-invoices stay far below it. */
const MAX_BYTES = 60 * 1024 * 1024;

/** Names the standards use for the XML inside a PDF. */
const KNOWN_NAME = /(factur-x|zugferd-invoice|xrechnung|order-x)\.xml$/i;

/** Loads the PDF reader in the browser only, so that the server bundle never carries it. */
const loadViewer = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("PDFs are read in the browser."))
    : import("@/tools/pdf/_kit/viewer");

/** Takes the XML out of a ZUGFeRD or Factur-X PDF, or says why there is none. */
const xmlFromPdf = async (
  file: File,
): Promise<{ bytes: Uint8Array } | { message: string }> => {
  const { openForViewing } = await loadViewer();
  const opened = await openForViewing(file);
  if (opened.state === "locked")
    return {
      message: "This PDF has a password. Save a copy without it and try again.",
    };
  if (opened.state === "failed") return { message: opened.message };
  const { document } = opened;
  try {
    const attached = [...((await document.getAttachments()) ?? [])];
    const found =
      attached.find(([, { filename }]) => KNOWN_NAME.test(filename)) ??
      attached.find(([, { filename }]) => /\.xml$/i.test(filename));
    const bytes =
      found &&
      (found[1].content ?? (await document.getAttachmentContent(found[0])));
    return bytes
      ? { bytes }
      : {
          message:
            "This is an ordinary PDF without invoice data in it, so it isn't an e-invoice. You can read it in any PDF program.",
        };
  } finally {
    void document.loadingTask.destroy();
  }
};

/** Opens an XML or PDF file and reads the invoice in it. */
export const openInvoice = async (file: File): Promise<OpenedFile> => {
  if (file.size > MAX_BYTES)
    return { ok: false, message: "This file is too large for an e-invoice." };
  try {
    const start = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
    const fromPdf = new TextDecoder("latin1").decode(start).includes("%PDF-");
    const read = fromPdf
      ? await xmlFromPdf(file)
      : { bytes: new Uint8Array(await file.arrayBuffer()) };
    if ("message" in read) return { ok: false, message: read.message };
    const xml = decodeXml(read.bytes);
    const result = readInvoice(xml);
    return result.ok ? { ...result, xml, fromPdf } : result;
  } catch {
    return {
      ok: false,
      message: "This file couldn't be read. Reload the page and try again.",
    };
  }
};
