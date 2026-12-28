import { describe, expect, it } from "vitest";

import { parseDay } from "@/lib/dates";
import { parseCsv } from "@/tools/data/_table/csv";

import { findLayout } from "../_match/columns";
import {
  BANK_FIELDS,
  BOOK_FIELDS,
  matchBank,
  readEntries,
  statement,
  type Entry,
} from "./logic";
import { SAMPLE_BANK, SAMPLE_BOOKS } from "./sample";

const entry = (
  date: string,
  rupees: number,
  reference = "",
  text = "",
): Entry => ({
  day: parseDay(`2026-11-${date}`)!,
  amount: Math.round(rupees * 100),
  reference,
  text,
});

/** Reads a small list. */
const read = (side: "bank" | "books", text: string) => {
  const sheet = { name: "x", rows: parseCsv(text).rows };
  return readEntries(
    [
      {
        sheet,
        layout: findLayout(sheet, side === "bank" ? BANK_FIELDS : BOOK_FIELDS),
      },
    ],
    side,
  );
};

describe("readEntries", () => {
  it("gives both sides the same direction", () => {
    const bank = read(
      "bank",
      "Date,Narration,Debit,Credit\n01/11/2026,Rent,500,\n02/11/2026,Sale,,900",
    );
    const books = read(
      "books",
      "Date,Particulars,Debit,Credit\n01/11/2026,Rent,,500\n02/11/2026,Sale,900,",
    );
    expect(bank.entries.map(({ amount }) => amount)).toEqual([-50_000, 90_000]);
    expect(books.entries.map(({ amount }) => amount)).toEqual([
      -50_000, 90_000,
    ]);
  });

  it("reads a single amount column with Dr and Cr", () => {
    const column = read(
      "bank",
      "Date,Narration,Amount,Dr/Cr\n01/11/2026,Rent,500,DR\n02/11/2026,Sale,900,CR",
    );
    const inside = read(
      "bank",
      "Date,Narration,Amount\n01/11/2026,Rent,500.00 Dr\n02/11/2026,Sale,900.00 Cr",
    );
    const books = read(
      "books",
      "Date,Narration,Amount,Dr/Cr\n01/11/2026,Rent,500,Cr\n02/11/2026,Sale,900,Dr",
    );
    for (const { entries } of [column, inside, books])
      expect(entries.map(({ amount }) => amount)).toEqual([-50_000, 90_000]);
  });

  it("counts rows with an amount and no date, but passes over balances and totals", () => {
    const list = read(
      "bank",
      "Date,Narration,Debit,Credit\n01/11/2026,Rent,500,\n,Total,500,0\n,,500,0\n01/11/2026,Opening Balance,,9000",
    );
    expect(list).toMatchObject({ skipped: 1 });
    expect(list.entries).toHaveLength(1);
  });
});

describe("matchBank", () => {
  /** Shortens matches for comparing. */
  const short = (bank: Entry[], books: Entry[], days = 5) =>
    matchBank(bank, books, days).map(({ status, why }) => [status, why]);

  it("matches by cheque number however late it clears", () => {
    expect(
      short(
        [entry("28", -5_000, "", "CHQ 000123456 PAID")],
        [entry("01", -5_000, "123456")],
      ),
    ).toEqual([["matched", "Same amount and number"]]);
  });

  it("gives equal amounts to the nearest dates", () => {
    const bank = [entry("03", 100), entry("01", 100)];
    const books = [entry("01", 100), entry("04", 100)];
    const matches = matchBank(bank, books, 5);
    expect(
      matches.map(({ bank: [a], books: [b] }) => Math.abs(a.day - b.day)),
    ).toEqual([0, 1]);
  });

  it("keeps money in and out apart", () => {
    expect(
      short([entry("01", 100)], [entry("01", -100)]).map(([status]) => status),
    ).toEqual(["bank-only", "books-only"]);
  });

  it("finds a deposit of several receipts", () => {
    expect(
      short(
        [entry("05", 600)],
        [
          entry("04", 100),
          entry("04", 200),
          entry("05", 300),
          entry("05", 950),
        ],
      ),
    ).toEqual([
      ["check", "3 entries in your books add up to it"],
      ["books-only", "Not in the statement"],
    ]);
  });

  it("points out another amount under the same number", () => {
    expect(
      short([entry("05", -540, "UTR998877")], [entry("05", -450, "998877")]),
    ).toEqual([["check", "Same number, but the amount differs"]]);
  });
});

describe("statement", () => {
  it("leads from the balance in the books to the one at the bank", () => {
    const bank = [
      entry("01", 1_000),
      entry("02", -118),
      entry("03", 50),
      entry("05", -540, "998877"),
    ];
    const books = [
      entry("01", 1_000),
      entry("09", -300),
      entry("10", 700),
      entry("05", -450, "998877"),
    ];
    const matches = matchBank(bank, books, 5);
    const start = 1_000_000;
    const total = (list: Entry[]) =>
      list.reduce((sum, { amount }) => sum + amount, 0);
    const {
      expected,
      uncleared,
      inTransit,
      bankCredits,
      bankDebits,
      differences,
    } = statement(matches, start + total(books));
    expect(expected).toBe(start + total(bank));
    expect({
      uncleared,
      inTransit,
      bankCredits,
      bankDebits,
      differences,
    }).toEqual({
      uncleared: 30_000,
      inTransit: 70_000,
      bankCredits: 5_000,
      bankDebits: 11_800,
      differences: -9_000,
    });
  });
});

describe("the sample", () => {
  it("explains the difference between both balances", () => {
    const matches = matchBank(
      read("bank", SAMPLE_BANK).entries,
      read("books", SAMPLE_BOOKS).entries,
      5,
    );
    expect(
      Object.fromEntries(
        (["matched", "check", "bank-only", "books-only"] as const).map(
          (status) => [
            status,
            matches.filter((match) => match.status === status).length,
          ],
        ),
      ),
    ).toEqual({ matched: 3, check: 2, "bank-only": 2, "books-only": 2 });
    expect(statement(matches, 25_507_000).expected).toBe(25_877_500);
  });
});
