import { describe, expect, it } from "vitest";

import { parseDay } from "@/lib/dates";
import { openOffice } from "@/tools/files/_kit/office";
import { findAll, textOf } from "@/tools/files/_kit/xml";

import { readWord } from "../resume-keyword-checker/read-file";
import {
  checkResume,
  emptyResume,
  exampleResume,
  readMonth,
  restoreResume,
  writeResume,
  type Resume,
} from "./logic";
import { plainText } from "./output";
import { writeResumeFile } from "./resume-docx";

const example = exampleResume();
const today = parseDay("2026-12-28") ?? 0;
/** Lists the remarks on the example with some changes. */
const remarks = (patch: Partial<Resume>) =>
  checkResume({ ...example, ...patch }, today)
    .map(({ text }) => text)
    .join("\n");

describe("writeResume", () => {
  it("leaves out empty parts and typed bullets", () => {
    const { sections } = writeResume({
      ...example,
      jobs: [{ ...example.jobs[0], points: "• One\n- Two\n\n" }],
      languages: " ",
    });
    expect(sections.map(({ title }) => title)).toEqual([
      "Summary",
      "Experience",
      "Skills",
      "Education",
      "Certificates",
    ]);
    expect(sections[1].items[0]).toMatchObject({ points: ["One", "Two"] });
    expect(writeResume(emptyResume(example)).sections).toEqual([]);
  });
  it("puts education first for a first job", () => {
    expect(writeResume({ ...example, isStarter: true }).sections[1].title).toBe(
      "Education",
    );
  });
  it("links only plain addresses", () => {
    const hrefs = writeResume({
      ...example,
      email: "a@b.in?cc=x@y.in",
      links: "javascript:alert(1)\ngithub.com/example\ndata:text/html,x",
    }).contacts.map(({ href }) => href);
    expect(hrefs.filter(Boolean)).toEqual(["https://github.com/example"]);
  });
});

describe("readMonth", () => {
  it("reads the usual ways to write a month", () => {
    const july = 2024 * 12 + 6;
    for (const text of ["Jul 2024", "July 2024", "07/2024", "2024-07"])
      expect(readMonth(text, false, today)).toBe(july);
    expect(readMonth("2024", true, today)).toBe(2024 * 12 + 11);
    expect(readMonth("Present", true, today)).toBe(2026 * 12 + 11);
    expect(readMonth("soon", true, today)).toBeUndefined();
  });
});

describe("checkResume", () => {
  it("is content with the example", () => {
    expect(checkResume(example, today)).toMatchObject([{ level: "good" }]);
  });
  it("finds missing contacts and private details", () => {
    expect(remarks({ email: "x", phone: "" })).toMatch(/email[^]*phone/);
    expect(remarks({ summary: "Date of birth 1 Jan 2000" })).toContain(
      "private details",
    );
    expect(remarks({ summary: "Responsible for sales" })).toContain(
      "Responsible for",
    );
  });
  it("finds gaps, wrong order and wrong dates", () => {
    const [now, before] = example.jobs;
    expect(remarks({ jobs: [now, { ...before, to: "Oct 2023" }] })).toContain(
      "8 months are open before Example Traders",
    );
    expect(remarks({ jobs: [before, now] })).toContain("newest job first");
    expect(remarks({ jobs: [{ ...now, to: "2020" }] })).toContain(
      "ends before it starts",
    );
  });
});

describe("restoreResume", () => {
  it("gives back what was saved and refuses other files", () => {
    expect(restoreResume(JSON.parse(JSON.stringify(example)))).toEqual(example);
    expect(restoreResume({ jobs: [] })).toBeUndefined();
  });
});

describe("writeResumeFile", () => {
  it("writes real headings, lists and links", async () => {
    const written = writeResume({ ...example, name: "Asha & <Verma>" });
    const file = await writeResumeFile(written, example);
    const office = await openOffice(file);
    const xml = await office.readXml(office.main);
    const styles = findAll(xml, "pStyle").map(({ open }) => open);
    expect(styles.filter((one) => one.includes("Heading1"))).toHaveLength(
      written.sections.length,
    );
    expect(findAll(xml, "numPr").length).toBeGreaterThan(5);
    expect(textOf(xml)).toContain("Asha & <Verma>");
    const text = await readWord(file);
    expect(text).toContain("Accounts Executive, Example Traders, Pune");
    expect(text).toContain("linkedin.com/in/example");
  });
});

describe("plainText", () => {
  it("writes every section", () => {
    const text = plainText(writeResume(example));
    expect(text).toContain("EXPERIENCE\nAccounts Executive, Example Traders");
    expect(text).toContain("(Jul 2024 – Present)\n- Match 900");
  });
});
