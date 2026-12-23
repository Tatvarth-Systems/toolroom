import { describe, expect, it } from "vitest";

import { sampleMail, writeMbox } from "../_mail/sample";
import { choicesOf, filterRows, isSeparator, NO_FILTER, toRows } from "./logic";
import { exportMbox, messageOf, openMbox, readMboxMail } from "./mailbox";

/** Makes a mailbox file. */
const box = (...parts: BlobPart[]) => new File(parts, "a.mbox");
const LINE = "From a@example.com Mon Nov  2 09:15:00 2026\n";

describe("isSeparator", () => {
  it("knows lines of different programs, and sentences", () => {
    for (const line of [
      "From 1234@xxx Mon Nov 02 09:15:00 +0000 2026",
      "From - Mon Nov  2 09:15:00 2026",
      "From MAILER-DAEMON Fri Jul  8 12:08:34 2011",
    ])
      expect(isSeparator(`${line}\r\nSubject: x\r\n`)).toBe(true);
    expect(isSeparator("From Margao, take the bus.\nIt leaves")).toBe(false);
    expect(isSeparator("From 9:15 on 2 May 2026 we meet\nat noon")).toBe(false);
  });
});

describe("openMbox", () => {
  it("lists messages with labels and attachments", async () => {
    const file = box(await writeMbox(sampleMail(new Blob(["x"]))));
    const { rows } = await openMbox({ file });
    expect(rows.map(({ subject }) => subject)).toEqual([
      "Goa trip: train and budget",
      "Your train ticket",
      "Re: Goa trip: train and budget",
      "Offers of the week",
      "फोटो",
    ]);
    expect(rows[0]).toMatchObject({
      from: "Asha Naik",
      address: "asha@example.com",
      to: "Ravi Kamat",
      labels: ["Inbox", "Travel", "Starred"],
      attachments: 2,
    });
    const mail = await readMboxMail({ file, row: rows[0] });
    expect(mail.attachments).toHaveLength(3);
    expect(mail.text).toContain("the train leaves");
  });

  it("puts lines with From back as they were", async () => {
    const file = box(
      `${LINE}Subject: a\n\n>From here\n>>From there\n> From quote\nFrom me at 9\n\n${LINE}Subject: b\n\nx\n`,
    );
    const { rows } = await openMbox({ file });
    expect(rows.map(({ quoted }) => quoted)).toEqual([true, false]);
    expect(await (await messageOf(file, rows[0])).text()).toBe(
      "Subject: a\n\nFrom here\n>From there\n> From quote\nFrom me at 9\n\n",
    );
  });

  it("finds every message wherever the windows of the search end", async () => {
    // Messages of an odd length move across the border of 8,000,000 bytes.
    const count = 2100;
    const filler = "0123456789abcdef\n".repeat(470);
    const parts = Array.from(
      { length: count },
      (_, index) =>
        `${LINE}Subject: m${index}\nX-Pad: ${"p".repeat(index % 97)}\n\n${filler}\n`,
    );
    const file = box(...parts);
    expect(file.size).toBeGreaterThan(16_000_000);
    const { rows } = await openMbox({ file });
    expect(rows).toHaveLength(count);
    let at = 0;
    for (const [index, part] of parts.entries()) {
      if (rows[index].subject !== `m${index}`) expect(index).toBe(-1);
      if (rows[index].end !== at + part.length) expect(index).toBe(-2);
      at += part.length;
    }
  });

  it("finds a message exactly at every place around a border", async () => {
    for (let shift = -60; shift <= 4; shift += 1) {
      const head = `${LINE}Subject: a\n\n`;
      const first = `${head}${"x".repeat(8_000_000 + shift - head.length - 1)}\n`;
      const { rows } = await openMbox({
        file: box(first, `${LINE}Subject: b\n\ny\n`),
      });
      if (rows.length !== 2 || rows[1].subject !== "b") expect(shift).toBe("");
    }
  });

  it("explains other files", async () => {
    await expect(openMbox({ file: box("PK\x03\x04") })).rejects.toThrow(/ZIP/);
    await expect(openMbox({ file: box("Subject: x\n\ny") })).rejects.toThrow(
      /EML Viewer/,
    );
  });
});

describe("exportMbox", () => {
  it("saves messages or their attachments", async () => {
    const file = box(await writeMbox(sampleMail(new Blob(["x"]))));
    const { rows } = await openMbox({ file });
    const input = { file, rows, name: "a.zip" };
    expect(await exportMbox({ ...input, what: "messages" })).toMatchObject({
      count: 5,
      failed: [],
    });
    // The picture of the text isn't an attachment.
    expect((await exportMbox({ ...input, what: "attachments" })).count).toBe(2);
    expect(
      await exportMbox({ ...input, rows: rows.slice(1), what: "attachments" }),
    ).toEqual({ count: 0, failed: [] });
  });
});

describe("filterRows", () => {
  it("searches, sorts and writes rows", async () => {
    const { rows } = await openMbox({
      file: box(await writeMbox(sampleMail(new Blob(["x"])))),
    });
    /** Gives the places of what fits. */
    const ids = (filter: object, oldest = false) =>
      filterRows(rows, { ...NO_FILTER, ...filter }, oldest).map(({ id }) => id);
    expect(ids({})[0]).toBe(4);
    expect(ids({}, true)[0]).toBe(1);
    expect(ids({ search: "goa ravi" })).toEqual([2, 0]);
    expect(ids({ label: "Promotions" })).toEqual([3]);
    expect(ids({ attachments: true })).toEqual([0]);
    expect(ids({ year: "2020" })).toEqual([]);
    expect(choicesOf(rows).years).toEqual(["2026"]);
    expect(toRows(rows)[1]).toContain("Inbox, Travel, Starred");
  });
});
