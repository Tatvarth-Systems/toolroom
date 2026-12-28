"use client";

import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { NumberField } from "@/components/ui/number-field";
import { formatDay } from "@/lib/dates";
import { formatRupees, readNumber } from "@/lib/money";
import { formatCount } from "@/tools/data/_table/format";
import { StatGrid } from "@/tools/text/_kit/stat-grid";

import { MatchReport, type ReportView } from "../_match/report";
import { SideInput } from "../_match/side-input";
import { useSide } from "../_match/use-side";
import {
  choosePortalSheets,
  GST_FIELDS,
  matchDocs,
  missingBySupplier,
  readDocs,
  readPortalJson,
  type GstDoc,
  type Pair,
  type Status,
} from "./logic";
import { SAMPLE_BOOKS, SAMPLE_PORTAL } from "./sample";

const PORTAL = { choose: choosePortalSheets, readJson: readPortalJson };
const SHOWN_SUPPLIERS = 8;

const VIEWS: readonly { id: Status; label: string; about: string }[] = [
  {
    id: "amount",
    label: "Amounts differ",
    about:
      "The invoice is in both files, but the figures don't agree. Look at the bill itself to see who is right.",
  },
  {
    id: "check",
    label: "Please check",
    about:
      "Probably the same invoice, written differently. Confirm each pair before you count on it.",
  },
  {
    id: "books-only",
    label: "Not in 2B",
    about:
      "In your books, but the supplier hasn't reported it for this period. Ask them, or look in the next month's GSTR-2B.",
  },
  {
    id: "portal-only",
    label: "Not in books",
    about:
      "The supplier reported it, but you haven't entered it. It may be a missing bill, or one that isn't yours.",
  },
  {
    id: "matched",
    label: "Matched",
    about: "Supplier, number and amounts agree within your tolerance.",
  },
];

const HEADERS = [
  "Supplier",
  "Note",
  "Number in books",
  "Number in 2B",
  "Tax in books",
  "Tax in 2B",
  "Difference",
  "Taxable in books",
  "Taxable in 2B",
  "Date in books",
  "Date in 2B",
  "GSTIN",
];

/** Writes paise as plain rupees that a spreadsheet can add up. */
const plain = (paise?: number): string =>
  paise === undefined ? "" : (paise / 100).toFixed(2);

/** Writes the day of a document. */
const dayOf = (doc?: GstDoc): string =>
  doc?.day === undefined ? "" : formatDay(doc.day);

/** Turns a pair into a row of the table. */
const rowOf = ({ books, portal, why }: Pair): string[] => [
  books?.name || portal?.name || "",
  why,
  books?.number ?? "",
  portal?.number ?? "",
  plain(books?.tax),
  plain(portal?.tax),
  plain((books?.tax ?? 0) - (portal?.tax ?? 0)),
  plain(books?.taxable),
  plain(portal?.taxable),
  dayOf(books),
  dayOf(portal),
  books?.gstin ?? portal?.gstin ?? "",
];

/** Writes paise as rupees for reading. */
const rupees = (paise: number): string => formatRupees(paise / 100);

/** Drafts a message that asks a supplier to report missing invoices. */
const messageFor = (docs: readonly GstDoc[]): string =>
  [
    "Hello,",
    "",
    "These invoices are not in our GSTR-2B yet. Please check if they are in your GSTR-1 with our GSTIN:",
    "",
    ...docs.map(
      (doc) =>
        `${doc.number}${dayOf(doc) && `, ${dayOf(doc)}`}, GST ${rupees(doc.tax)}`,
    ),
    "",
    "Please tell us when they will be reported. Thank you.",
  ].join("\n");

/** Compares a purchase register with GSTR-2B and lists what differs. */
const GstrReconciliation = () => {
  const books = useSide(GST_FIELDS);
  const portal = useSide(GST_FIELDS, PORTAL);
  const [tolerance, setTolerance] = useState("1");
  const [isSample, setIsSample] = useState(false);

  const own = useMemo(() => readDocs(books.used, "books"), [books.used]);
  const theirs = useMemo(() => readDocs(portal.used, "portal"), [portal.used]);
  const limit = readNumber(tolerance, { max: 1000 });
  const paise = Math.round((limit.value ?? 0) * 100);
  const pairs = useMemo(
    () => matchDocs(own.docs, theirs.docs, paise),
    [own.docs, theirs.docs, paise],
  );
  const views = useMemo(
    (): ReportView[] =>
      VIEWS.map((view) => ({
        ...view,
        headers: HEADERS,
        rows: pairs.filter(({ status }) => status === view.id).map(rowOf),
      })),
    [pairs],
  );
  const suppliers = useMemo(() => missingBySupplier(pairs), [pairs]);

  /** Adds up the tax of documents. */
  const taxOf = (docs: readonly GstDoc[]) =>
    docs.reduce((sum, { tax }) => sum + tax, 0);
  const ready = own.docs.length > 0 && theirs.docs.length > 0;
  const isEmpty = !books.used.length && !portal.used.length;
  const skipped = own.skipped + theirs.skipped;
  const blocked = theirs.docs.filter((doc) => doc.blocked);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <SideInput
          title="Your purchase register"
          hint="Excel or CSV from Tally, Zoho, Busy or your own sheet"
          side={books}
          rowCount={own.docs.length}
          missing={own.missing}
        />
        <SideInput
          title="GSTR-2B from the portal"
          hint="Excel or JSON, as downloaded"
          accept=".xlsx,.xls,.json,.csv"
          side={portal}
          rowCount={theirs.docs.length}
          missing={theirs.missing}
        />
      </div>
      {isEmpty && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            books.paste(SAMPLE_BOOKS, "Sample register");
            portal.paste(SAMPLE_PORTAL, "Sample GSTR-2B");
            setIsSample(true);
          }}
        >
          <Sparkles aria-hidden="true" />
          Try it with a sample
        </Button>
      )}
      {!isEmpty && isSample && books.name === "Sample register" && (
        <p className="text-sm text-muted">
          These are made-up companies and figures.
        </p>
      )}
      {ready && (
        <>
          <NumberField
            label="Ignore differences up to"
            prefix="₹"
            hint="For rounding. ₹1 suits most registers"
            value={tolerance}
            error={limit.error}
            onChange={setTolerance}
            className="max-w-xs"
          />
          <div className="space-y-2">
            <StatGrid
              className="sm:grid-cols-4"
              tiles={[
                { label: "GST in your books", value: rupees(taxOf(own.docs)) },
                { label: "GST in GSTR-2B", value: rupees(taxOf(theirs.docs)) },
                {
                  label: "Fully matched",
                  value: rupees(
                    pairs
                      .filter(({ status }) => status === "matched")
                      .reduce((sum, pair) => sum + (pair.portal?.tax ?? 0), 0),
                  ),
                },
                {
                  label: "Not in GSTR-2B",
                  value: rupees(
                    suppliers.reduce((sum, { tax }) => sum + tax, 0),
                  ),
                },
              ]}
            />
            <p className="text-xs text-muted">
              Credit notes are taken off.
              {blocked.length > 0 &&
                ` ${rupees(taxOf(blocked))} of the GST in GSTR-2B is marked as not available for credit.`}
              {skipped > 0 &&
                ` ${formatCount(skipped)} ${skipped === 1 ? "row" : "rows"} without a valid GSTIN or number left out, such as totals.`}
            </p>
          </div>
          <MatchReport views={views} filename="gstr-2b-reconciliation" />
          {suppliers.length > 0 && (
            <section aria-label="Suppliers to ask" className="space-y-3">
              <h2 className="font-sans text-base font-semibold tracking-normal">
                Suppliers to ask
              </h2>
              <ul className="divide-y divide-border rounded-card border border-border">
                {suppliers
                  .slice(0, SHOWN_SUPPLIERS)
                  .map(({ gstin, name, tax, docs }) => (
                    <li
                      key={gstin}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <span className="min-w-0">
                        <span className="block font-medium">
                          {name || gstin}
                        </span>
                        <span className="text-muted">
                          {docs.length}{" "}
                          {docs.length === 1 ? "invoice" : "invoices"}, GST{" "}
                          {rupees(tax)}
                        </span>
                      </span>
                      <CopyButton
                        value={messageFor(docs)}
                        label="Copy message"
                      />
                    </li>
                  ))}
              </ul>
              {suppliers.length > SHOWN_SUPPLIERS && (
                <p className="text-xs text-muted">
                  The {SHOWN_SUPPLIERS} with the most GST. The rest are in the
                  list Not in 2B.
                </p>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default GstrReconciliation;
