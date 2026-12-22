import { downloadBlob } from "@/lib/download";

import { fileName } from "./characters";
import type { PdfFonts } from "./pdf";
import type { DocumentView } from "./types";

/** Loads a font from this site as the binary string jsPDF expects. */
const loadFont = async (url: URL): Promise<string> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Font request failed: ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let text = "";
  // Converted in pieces, because String.fromCharCode can't take 50,000 arguments at once.
  for (let start = 0; start < bytes.length; start += 8192)
    text += String.fromCharCode(...bytes.subarray(start, start + 8192));
  return text;
};

/** Loads the two fonts the PDFs embed. */
export const loadFonts = async (): Promise<PdfFonts> => {
  const [regular, bold] = await Promise.all([
    loadFont(new URL("./fonts/inter-regular.ttf", import.meta.url)),
    loadFont(new URL("./fonts/inter-semibold.ttf", import.meta.url)),
  ]);
  return { regular, bold };
};

/** Loads jsPDF in the browser only, when a PDF is made, so the server bundle never carries it. */
const loadPdf = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("PDFs are made in the browser."))
    : import("./pdf");

/** Makes the PDF and saves it. The PDF code and fonts are only fetched the first time this runs. */
export const downloadPdf = async (
  views: readonly DocumentView[],
  copies: readonly string[],
) => {
  const [{ renderPdf }, fonts] = await Promise.all([loadPdf(), loadFonts()]);
  downloadBlob(
    renderPdf(views, copies, fonts).output("blob"),
    fileName(views[0], "pdf"),
  );
};
