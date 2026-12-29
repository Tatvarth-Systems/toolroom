import { fileName } from "@/tools/business/_documents/characters";
import type { DocumentKind } from "@/tools/business/_documents/kind";
import type { DocumentView } from "@/tools/business/_documents/types";

import { invoiceView } from "../_einvoice/view";
import { writeUbl } from "../_einvoice/write-ubl";
import { BLANK, EXAMPLE, nextInvoice, restoreDraft, stamp } from "./draft";
import { EInvoiceEditor } from "./editor";
import { buildInvoice, findProblems, type EInvoiceDraft } from "./logic";

/** Draws the page for people: the same invoice as the XML, with a note on which of the two counts. */
const viewOf = (draft: EInvoiceDraft): DocumentView =>
  invoiceView(
    buildInvoice(draft),
    "This page is a copy for reading. The XML file is the invoice.",
  );

export const kind: DocumentKind<EInvoiceDraft> = {
  slug: "e-invoice-generator",
  noun: "e-invoice",
  example: EXAMPLE,
  dateExample: (today) => stamp(EXAMPLE, today),
  start: (_, today) => stamp(BLANK, today),
  next: [{ label: "Next e-invoice", build: nextInvoice }],
  restore: restoreDraft,
  view: viewOf,
  copies: () => [""],
  problems: findProblems,
  Editor: EInvoiceEditor,
  dataFile: {
    label: "Download XML",
    type: "application/xml",
    pdfLabel: "PDF copy to read",
    build: (draft) => ({
      name: fileName(viewOf(draft), "xml"),
      text: writeUbl(buildInvoice(draft)),
    }),
  },
};
