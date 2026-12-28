import { uniqueNames } from "@/tools/data/_table/zip";

import { fileNameOf } from "../_kit/file-name";
import type { Letter } from "../_kit/letter";
import { fillText, lookupIn, type MergeList } from "../_kit/merge";

/** Most rows handled at once; every one becomes a Word file in memory. */
export const MOST_ROWS = 1000;

export const SAMPLE_LIST = `Name\tAddress\tJob title\tNew salary\tFrom
Bilal Khan\t4 Lake View, Pune 411005\tSales Executive\t42000\t01/04/2027
Charu Mehta\t18 MG Road, Pune 411001\tAccountant\t51500\t01/04/2027
Dev Nair\t7 Hill Street, Nashik 422001\tStore Manager\t58000\t01/05/2027`;

export const SAMPLE_MESSAGE = `Hello {{Name}},

from {{From|date}} your salary is {{New salary|rupees}} a month. You will get the letter this week.

Thank you for your work!`;

/** Letter for the sample template. */
export const SAMPLE_LETTER: Letter = {
  sender: {
    company: "Example Foods Private Limited",
    address: "12 Station Road, Pune 411001",
    contact: "hr@example.com",
    logo: "",
    signer: "",
    signerTitle: "",
    signature: "",
  },
  blocks: [
    { kind: "text", text: "{{Name}}\n{{Address}}" },
    { kind: "text", text: "Your new salary", isBold: true },
    { kind: "text", text: "Dear {{Name}}," },
    {
      kind: "text",
      text: "Thank you for your good work as {{Job title}}. From {{From|date}}, your salary will be {{New salary|rupees}} a month ({{New salary|words}}).",
    },
    { kind: "text", text: "All other terms of your employment stay the same." },
    {
      kind: "sign",
      people: [{ picture: "", lines: ["Asha Rao", "Head of HR"] }],
    },
  ],
};

/** Names the files after a pattern with fields, safe for every system and without repeats. */
export const nameFiles = (
  pattern: string,
  list: MergeList,
  ending: string,
): string[] =>
  uniqueNames(
    list.rows.map((row, index) => {
      const number = String(index + 1).padStart(
        String(list.rows.length).length,
        "0",
      );
      const name = fillText(
        pattern,
        lookupIn(list, row, { Number: number }),
      ).trim();
      return `${fileNameOf(name) || number}.${ending}`;
    }),
  );

/** Writes the message for every row. */
export const writeMessages = (template: string, list: MergeList): string[] =>
  list.rows.map((row) => fillText(template, lookupIn(list, row)));

/** Adds the messages to the list as a last column. */
export const messageRows = (
  list: MergeList,
  messages: readonly string[],
): string[][] => [
  [...list.columns, "Message"],
  ...list.rows.map((row, index) => [
    ...list.columns.map((_, column) => row[column] ?? ""),
    messages[index],
  ]),
];
