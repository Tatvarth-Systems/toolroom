"use client";

import { useMemo, useState } from "react";
import { Download, FileCode2, Printer } from "lucide-react";
import { createPortal } from "react-dom";

import { CheckList } from "@/components/tool/check-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { downloadBlob, downloadText } from "@/lib/download";
import { formatNumber } from "@/lib/money";
import { useHydrated } from "@/lib/use-hydrated";
import { usePrintTitle } from "@/lib/use-print-title";
import { fileName, undrawable } from "@/tools/business/_documents/characters";
import { downloadPdf } from "@/tools/business/_documents/export";
import { DocumentSheet } from "@/tools/business/_documents/sheet";
import type { DocumentView } from "@/tools/business/_documents/types";
import { FileDrop } from "@/tools/data/_table/file-drop";

import { checkInvoice } from "../_einvoice/checks";
import {
  formatName,
  type EAttachment,
  type EInvoice,
} from "../_einvoice/model";
import { invoiceView } from "../_einvoice/view";
import { writeUbl } from "../_einvoice/write-ubl";
import { EXAMPLE } from "../e-invoice-generator/draft";
import { buildInvoice } from "../e-invoice-generator/logic";
import { attachedFile } from "./attachment";
import { openInvoice } from "./read-file";

type Shown = {
  invoice: EInvoice;
  xml: string;
  /** Name of the file, or nothing for the example. */
  name: string;
  fromPdf: boolean;
};

const EXAMPLE_INVOICE = buildInvoice(EXAMPLE);

const SAMPLE: Shown = {
  invoice: EXAMPLE_INVOICE,
  xml: writeUbl(EXAMPLE_INVOICE),
  name: "",
  fromPdf: false,
};

/** Keeps a print-ready copy under <body>, where the print styles show it and hide everything else. */
const PrintCopy = ({ view }: { view: DocumentView }) => {
  usePrintTitle(fileName(view, "pdf").replace(/\.pdf$/, ""));
  return createPortal(
    <div className="print-only text-[9pt]">
      <DocumentSheet view={view} copy="" />
    </div>,
    document.body,
  );
};

/** One file or link inside the invoice. */
const Attachment = ({ item }: { item: EAttachment }) => (
  <li className="flex flex-wrap items-center justify-between gap-2 py-2">
    <span className="min-w-0 wrap-anywhere">
      {item.name || "Attachment"}
      {item.description && (
        <span className="block text-xs text-muted">{item.description}</span>
      )}
      {item.url && (
        // Shown as text: a link from a stranger's invoice should be read before it is opened.
        <span className="block font-mono text-xs text-muted">{item.url}</span>
      )}
    </span>
    {item.data && (
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          const file = attachedFile(item);
          if (file) downloadBlob(file.blob, file.name);
        }}
      >
        <Download aria-hidden="true" />
        Save
      </Button>
    )}
  </li>
);

/** E-invoice viewer UI: opens an XML or PDF e-invoice and shows it as a page, with checks and its attachments. */
const EInvoiceViewer = () => {
  const hydrated = useHydrated();
  const [shown, setShown] = useState<Shown>(SAMPLE);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const { invoice, xml, name } = shown;

  const view = useMemo(
    () =>
      invoiceView(
        invoice,
        "Copy for reading, made from the XML data. The XML file is the invoice.",
      ),
    [invoice],
  );
  const checks = useMemo(() => checkInvoice(invoice), [invoice]);
  const foreign = useMemo(() => undrawable(view), [view]);

  /** Opens the first file; one that can't be read leaves the last invoice on screen. */
  const open = async ([file]: File[]) => {
    setBusy(true);
    setProblem("");
    const opened = await openInvoice(file);
    if (opened.ok) setShown({ ...opened, name: file.name });
    else setProblem(opened.message);
    setBusy(false);
  };

  /** Saves the page as a PDF. */
  const savePdf = async () => {
    setBusy(true);
    setProblem("");
    try {
      await downloadPdf([view], [""]);
    } catch {
      setProblem(
        "The PDF couldn't be made. Press Print and choose Save as PDF instead.",
      );
    }
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      {hydrated && <PrintCopy view={view} />}
      <FileDrop
        accept=".xml,.pdf,application/xml,text/xml,application/pdf"
        onFiles={(files) => void open(files)}
        title="Drop an e-invoice here"
        hint="XRechnung, ZUGFeRD, Factur-X or Peppol, as XML or PDF. It stays on your device."
      />
      <div role="status" className="text-sm">
        {busy && <p className="text-muted">Working…</p>}
        {problem && <p className="text-danger">{problem}</p>}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-8">
        <div className="min-w-0 space-y-3">
          <p className="text-sm text-muted">
            {name ? (
              <>
                From <span className="wrap-anywhere">{name}</span>
                {shown.fromPdf && ". This is the data inside the PDF"}
              </>
            ) : (
              "This is an example with made-up details. Open a file to see yours."
            )}
          </p>
          <div
            role="region"
            aria-label="Invoice"
            tabIndex={0}
            className="overflow-x-auto rounded-card border border-border-strong"
          >
            {/* Sizes follow the sheet's width, so this is a scaled page: 9pt text on 595pt of A4. */}
            <div className="@container min-w-136 lg:min-w-0">
              <div className="min-h-[141.4cqw] bg-white p-[6.7cqw] text-[1.511cqw]">
                <DocumentSheet view={view} copy="" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5 max-lg:order-first">
          <div className="space-y-2">
            <p className="text-sm text-muted">Format</p>
            <p className="flex flex-wrap gap-2">
              <Badge tone="accent">{formatName(invoice)}</Badge>
              <Badge tone="neutral">{invoice.syntax}</Badge>
            </p>
          </div>
          <CheckList checks={checks} />
          <p className="text-xs leading-relaxed text-muted">
            These checks cover the sums and the main details. They don’t replace
            the official validator, and they can’t tell who really sent the
            invoice.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => void savePdf()}
              disabled={busy || foreign.length > 0}
            >
              <Download aria-hidden="true" />
              Save as PDF
            </Button>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer aria-hidden="true" />
              Print
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                downloadText(xml, fileName(view, "xml"), "application/xml")
              }
            >
              <FileCode2 aria-hidden="true" />
              Save XML
            </Button>
            <CopyButton value={xml} label="Copy XML" />
          </div>
          {foreign.length > 0 && (
            <p className="text-sm text-warning">
              The PDF font can’t draw {foreign.slice(0, 5).join(" ")}. Press
              Print and choose Save as PDF instead.
            </p>
          )}
          {invoice.attachments.length > 0 && (
            <section aria-label="Attachments">
              <h2 className="font-sans text-sm font-medium tracking-normal">
                Attachments ({formatNumber(invoice.attachments.length)})
              </h2>
              <ul className="divide-y divide-border text-sm">
                {invoice.attachments.map((item, index) => (
                  <Attachment key={index} item={item} />
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default EInvoiceViewer;
