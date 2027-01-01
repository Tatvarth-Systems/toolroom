import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste or drop the old version of the file on the left and the new version on the right. Press Sample on both to try a price list.",
    "Check Match rows by. A column with a unique value in every row, such as an ID or SKU, is picked for you.",
    "Read the changed rows, with each old value struck through beside its new one, then the added and removed rows.",
    "Adjust what counts as a change: case, spaces, number formats or whole columns to ignore.",
    "Download the changes as CSV, one change per line or one row per record.",
  ],
  sections: [
    {
      heading: "A diff for spreadsheets",
      paragraphs: [
        "A supplier sends this month's price list, the CRM export from Monday differs from Friday's, a colleague edited the stock sheet: what actually changed? A text diff is no help because rows move around and a single edit shows up as a whole changed line. This tool compares the data instead, row by row and cell by cell.",
        "Rows are matched by a key column, such as a SKU, order number, employee ID or email address, so it doesn't matter if the new file is sorted differently or has rows inserted in the middle. Each matched row is compared column by column, and only the cells that differ are shown.",
      ],
    },
    {
      heading: "Key column or row position",
      paragraphs: [
        "A key gives the most useful result. A column is suggested only when it is filled and unique in both files. If no column is unique, choose Row position to compare row 1 with row 1, row 2 with row 2, and so on; that works when the files are the same list in the same order, but an inserted row will make everything after it look changed.",
        "If a key appears twice in the same file, only the first row is compared, and a note says how many were skipped. Columns are matched by name, ignoring case, so columns in another order or with other capitals don't break the comparison. A column that was renamed can't be matched: it is listed as one removed and one new column.",
      ],
    },
    {
      heading: "Ignoring changes that don't matter",
      paragraphs: [
        "Exports often differ in ways nobody cares about. Ignore extra spaces treats `Pune ` as `Pune`. Compare numbers by value treats `2,450`, `2450.00` and `₹2,450` as the same amount, while `₹500` and `$500` stay different, which matters when one file came out of Excel and the other out of a database. Ignore upper and lower case handles `Gel pen pack` versus `Gel Pen Pack`. Columns to ignore leaves out fields such as a last-modified timestamp that always changes.",
        "The download lists every difference, even when the on-screen list is long. For combining two different files rather than comparing versions, use [CSV Join](/tools/csv-join); for JSON, use [JSON Diff](/tools/json-diff). Both files are compared in your browser and never uploaded.",
      ],
    },
  ],
  useCases: [
    "Checking what a supplier changed in a new price list before updating your shop.",
    "Auditing edits to a shared stock, payroll or attendance sheet.",
    "Verifying that a data migration or import didn't alter records.",
    "Developers checking a test fixture or seed file after regeneration.",
  ],
  faq: [
    {
      question: "How do I compare two CSV files for differences?",
      answer:
        "Paste the old and new versions, pick a column that identifies each row, such as an ID, and the tool lists rows added, removed and changed, with old and new values side by side.",
    },
    {
      question: "Does the row order matter?",
      answer:
        "Not when you match by a key column; rows are paired by their key wherever they are. Only Row position compares by order, for files without a unique column.",
    },
    {
      question: "Can I compare two Excel files?",
      answer:
        "Save each sheet as CSV first, or convert it with the Excel to CSV tool, then compare the two CSV files here.",
    },
    {
      question: "Why are numbers shown as changed when they look the same?",
      answer:
        "One file may write 2450 and the other 2,450.00. Turn on Compare numbers by value to treat them as equal; it is on by default.",
    },
  ],
});
