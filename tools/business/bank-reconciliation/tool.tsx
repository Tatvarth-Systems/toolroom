"use client";

import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";

import { ResultRows } from "@/components/tool/calculator";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { formatDay } from "@/lib/dates";
import { formatRupees, readNumber } from "@/lib/money";
import { formatCount } from "@/tools/data/_table/format";

import { MatchReport, type ReportView } from "../_match/report";
import { SideInput } from "../_match/side-input";
import { useSide } from "../_match/use-side";
import {
  BANK_FIELDS,
  BOOK_FIELDS,
  matchBank,
  readEntries,
  statement,
  type BankMatch,
  type BankStatus,
  type Entry,
} from "./logic";
import { SAMPLE_BALANCES, SAMPLE_BANK, SAMPLE_BOOKS } from "./sample";

const VIEWS: readonly { id: BankStatus; label: string; about: string }[] = [
  {
    id: "check",
    label: "Please check",
    about:
      "Several entries that add up to one, or the same number with another amount. Confirm them before you rely on the statement.",
  },
  {
    id: "bank-only",
    label: "Only at the bank",
    about:
      "Charges, interest, direct payments and receipts nobody entered. Most of these need an entry in your books.",
  },
  {
    id: "books-only",
    label: "Only in the books",
    about:
      "Usually cheques not yet cleared and deposits on their way. Old ones deserve a question.",
  },
  {
    id: "matched",
    label: "Matched",
    about: "Same amount, with the same number or a date close enough.",
  },
];

const HEADERS = [
  "Note",
  "Bank date",
  "At the bank",
  "Books date",
  "In the books",
  "Bank description",
  "Books description",
  "Reference",
];

/** Joins the days of some entries. */
const daysOf = (entries: readonly Entry[]): string =>
  [
    ...new Set(
      entries
        .map(({ day }) => day)
        .toSorted((a, b) => a - b)
        .map(formatDay),
    ),
  ].join(", ");

/** Adds up entries in rupees for a spreadsheet; blank without any. */
const sumOf = (entries: readonly Entry[]): string =>
  entries.length
    ? (entries.reduce((sum, { amount }) => sum + amount, 0) / 100).toFixed(2)
    : "";

/** Joins the descriptions of some entries. */
const textOf = (entries: readonly Entry[]): string =>
  entries.map(({ text }) => text).join(" + ");

/** Turns a match into a row of the table. */
const rowOf = ({ bank, books, why }: BankMatch): string[] => [
  why,
  daysOf(bank),
  sumOf(bank),
  daysOf(books),
  sumOf(books),
  textOf(bank),
  textOf(books),
  [...new Set([...bank, ...books].map(({ reference }) => reference))]
    .filter(Boolean)
    .join(", "),
];

/** Writes paise as rupees for reading. */
const rupees = (paise: number): string => formatRupees(paise / 100);

const BALANCE = { min: -1e12, max: 1e12 };

/** Matches a bank statement with the books and writes the reconciliation statement. */
const BankReconciliation = () => {
  const bank = useSide(BANK_FIELDS);
  const books = useSide(BOOK_FIELDS);
  const [days, setDays] = useState("5");
  const [bookBalance, setBookBalance] = useState("");
  const [bankBalance, setBankBalance] = useState("");

  const atBank = useMemo(() => readEntries(bank.used, "bank"), [bank.used]);
  const inBooks = useMemo(() => readEntries(books.used, "books"), [books.used]);
  const gap = readNumber(days, { max: 60, integer: true });
  const allowed = gap.value ?? 0;
  const matches = useMemo(
    () => matchBank(atBank.entries, inBooks.entries, allowed),
    [atBank.entries, inBooks.entries, allowed],
  );
  const views = useMemo(
    (): ReportView[] =>
      VIEWS.map((view) => ({
        ...view,
        headers: HEADERS,
        rows: matches.filter(({ status }) => status === view.id).map(rowOf),
      })),
    [matches],
  );

  const own = readNumber(bookBalance, BALANCE);
  const theirs = readNumber(bankBalance, BALANCE);
  const parts = statement(matches, Math.round((own.value ?? 0) * 100));
  const difference =
    theirs.value === undefined || own.value === undefined
      ? undefined
      : Math.round(theirs.value * 100) - parts.expected;
  const ready = atBank.entries.length > 0 && inBooks.entries.length > 0;
  const skipped = atBank.skipped + inBooks.skipped;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <SideInput
          title="Bank statement"
          hint="Excel or CSV from net banking"
          side={bank}
          rowCount={atBank.entries.length}
          missing={atBank.missing}
        />
        <SideInput
          title="Your books"
          hint="Bank ledger or cash book as Excel or CSV"
          side={books}
          rowCount={inBooks.entries.length}
          missing={inBooks.missing}
        />
      </div>
      {!bank.used.length && !books.used.length && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            bank.paste(SAMPLE_BANK, "Sample statement");
            books.paste(SAMPLE_BOOKS, "Sample books");
            setBookBalance(SAMPLE_BALANCES.books);
            setBankBalance(SAMPLE_BALANCES.bank);
          }}
        >
          <Sparkles aria-hidden="true" />
          Try it with a sample
        </Button>
      )}
      {ready && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberField
              label="Closing balance in books"
              prefix="₹"
              hint="Put a minus for an overdraft"
              value={bookBalance}
              error={own.error}
              onChange={setBookBalance}
            />
            <NumberField
              label="Closing balance at bank"
              prefix="₹"
              value={bankBalance}
              error={theirs.error}
              onChange={setBankBalance}
            />
            <NumberField
              label="Dates may differ by"
              suffix="days"
              hint="Time for a cheque to clear"
              value={days}
              error={gap.error}
              onChange={setDays}
            />
          </div>
          <section
            aria-label="Reconciliation statement"
            className="max-w-xl space-y-3"
          >
            <h2 className="font-sans text-base font-semibold tracking-normal">
              Reconciliation statement
            </h2>
            <ResultRows
              rows={[
                ...(own.value === undefined
                  ? []
                  : [
                      {
                        label: "Balance in your books",
                        value: formatRupees(own.value),
                      },
                    ]),
                {
                  label: "Add: payments the bank hasn't made yet",
                  value: rupees(parts.uncleared),
                },
                {
                  label: "Less: receipts the bank hasn't credited yet",
                  value: rupees(parts.inTransit),
                },
                {
                  label: "Add: receipts missing in your books",
                  value: rupees(parts.bankCredits),
                },
                {
                  label: "Less: charges and payments missing in your books",
                  value: rupees(parts.bankDebits),
                },
                ...(parts.differences
                  ? [
                      {
                        label: "Pairs with different amounts",
                        value: rupees(parts.differences),
                      },
                    ]
                  : []),
                ...(own.value === undefined
                  ? []
                  : [
                      {
                        label: "Balance the bank should show",
                        value: rupees(parts.expected),
                        strong: true,
                      },
                    ]),
              ]}
            />
            <p
              role="status"
              className={
                difference === undefined
                  ? "text-sm text-muted"
                  : difference === 0
                    ? "text-sm text-success"
                    : "text-sm text-danger"
              }
            >
              {difference === undefined
                ? "Enter both closing balances to see if they agree."
                : difference === 0
                  ? "Both balances agree."
                  : `${rupees(Math.abs(difference))} is still unexplained. Check that both lists cover the same dates, and add cheques left open from last month.`}
            </p>
            {skipped > 0 && (
              <p className="text-xs text-muted">
                {formatCount(skipped)} {skipped === 1 ? "row" : "rows"} with an
                amount but no date left out.
              </p>
            )}
          </section>
          <MatchReport views={views} filename="bank-reconciliation" />
        </>
      )}
    </div>
  );
};

export default BankReconciliation;
