import { describe, expect, it } from "vitest";

import { parseVcf } from "../vcf-to-csv/logic";
import {
  csvToVcf,
  escapeValue,
  foldLine,
  guessMapping,
  normalisePhone,
  parseBirthday,
  splitPhones,
  type VcfOptions,
} from "./logic";

const options: VcfOptions = {
  version: "3.0",
  countryCode: "91",
  dateOrder: "dmy",
};

describe("guessMapping", () => {
  it("recognises common header names", () => {
    expect(
      guessMapping([
        "Name",
        "Mobile No",
        "Office Phone",
        "Email ID",
        "Company",
        "Home Address",
        "PIN Code",
        "DOB",
        "Order number",
      ]),
    ).toEqual([
      "fullName",
      "mobile",
      "workPhone",
      "email",
      "organization",
      "ignore",
      "postcode",
      "birthday",
      "ignore",
    ]);
    expect(
      guessMapping(["first_name", "last_name", "phone", "phone", "city"]),
    ).toEqual(["first", "last", "phone", "phone", "city"]);
  });
});

describe("normalisePhone", () => {
  it("adds +91 to Indian numbers written locally", () => {
    expect(normalisePhone("080 2222 3333", "91")).toBe("+918022223333");
    expect(normalisePhone("98450 12345", "91")).toBe("+919845012345");
    expect(normalisePhone("098450-12345", "91")).toBe("+919845012345");
    expect(normalisePhone("919845012345", "91")).toBe("+919845012345");
    expect(normalisePhone("0091 98450 12345", "91")).toBe("+919845012345");
  });

  it("leaves numbers it can't be sure about as typed", () => {
    expect(normalisePhone("+1 415 555 0100", "91")).toBe("+1 415 555 0100");
    expect(normalisePhone("4022223333", "91")).toBe("4022223333");
    expect(normalisePhone("1800-123-456", "91")).toBe("1800-123-456");
    expect(normalisePhone("98450 12345", "")).toBe("98450 12345");
    expect(normalisePhone("020 7946 0958", "44")).toBe("+442079460958");
  });
});

describe("splitPhones", () => {
  it("splits cells holding several numbers but not one number with separators", () => {
    expect(splitPhones("98450 12345 / 080 2222 3333")).toEqual([
      "98450 12345",
      "080 2222 3333",
    ]);
    expect(splitPhones("98450-12345")).toEqual(["98450-12345"]);
    expect(splitPhones(" ")).toEqual([]);
  });
});

describe("parseBirthday", () => {
  it("reads E-mail headers and the dates Excel writes", () => {
    expect(guessMapping(["E-Mail", "Work E-mail"])).toEqual([
      "email",
      "workEmail",
    ]);
    expect(parseBirthday("21/05/90", "dmy")).toBe("1990-05-21");
    expect(parseBirthday("21-May-1990", "dmy")).toBe("1990-05-21");
    expect(parseBirthday("15/08/47", "dmy")).toBe("1947-08-15");
  });

  it("reads ISO, day-first and month-first dates and rejects impossible ones", () => {
    expect(parseBirthday("1990-5-21", "dmy")).toBe("1990-05-21");
    expect(parseBirthday("05/04/1990", "dmy")).toBe("1990-04-05");
    expect(parseBirthday("05/04/1990", "mdy")).toBe("1990-05-04");
    expect(parseBirthday("31/02/1990", "dmy")).toBe("");
    expect(parseBirthday("soon", "dmy")).toBe("");
  });
});

describe("escapeValue and foldLine", () => {
  it("escapes special characters", () => {
    expect(escapeValue("a,b;c\\d\ne")).toBe("a\\,b\\;c\\\\d\\ne");
  });

  it("folds long lines at 75 bytes without splitting characters", () => {
    const folded = foldLine(`NOTE:${"नमस्ते ".repeat(10)}`);
    const parts = folded.split("\r\n ");
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts)
      expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    expect(parts.join("")).toBe(`NOTE:${"नमस्ते ".repeat(10)}`);
  });
});

describe("csvToVcf", () => {
  const CSV = [
    "Name,Mobile,Office Phone,Email,Company,City,PIN,Birthday,Notes,Groups",
    'Asha Rao,98450 12345,080 2222 3333,asha@example.com,"Rao Clinic, Bengaluru",Bengaluru,560001,21/05/1990,"Call after 5; not Sunday",Family;Doctors',
    "राम कुमार,9876543210,,,,,,,,",
    ",,,,,,,,,",
  ].join("\n");

  it("writes vCards that read back with the same details", () => {
    const result = csvToVcf(CSV, null, options);
    expect(result).toMatchObject({ contacts: 2, skipped: 1 });
    expect(result?.output).toContain("TEL;TYPE=CELL:+919845012345\r\n");
    expect(result?.output.endsWith("END:VCARD\r\n")).toBe(true);
    const [asha, ram] = parseVcf(result?.output ?? "");
    expect(asha).toMatchObject({
      fullName: "Asha Rao",
      first: "Asha",
      last: "Rao",
      organization: "Rao Clinic, Bengaluru",
      birthday: "1990-05-21",
      note: "Call after 5; not Sunday",
      groups: ["Family", "Doctors"],
    });
    expect(asha.phones).toEqual([
      { value: "+919845012345", types: ["cell"] },
      { value: "+918022223333", types: ["work"] },
    ]);
    expect(asha.addresses[0]).toMatchObject({
      city: "Bengaluru",
      postcode: "560001",
    });
    expect(ram.fullName).toBe("राम कुमार");
  });

  it("writes vCard 4.0 with lower-case types and compact birthdays", () => {
    const output =
      csvToVcf(CSV, null, { ...options, version: "4.0" })?.output ?? "";
    expect(output).toContain("VERSION:4.0");
    expect(output).toContain("TEL;TYPE=cell:+919845012345");
    expect(output).toContain("BDAY:19900521");
  });

  it("follows a mapping chosen by hand", () => {
    const result = csvToVcf(
      "a,b\nAsha,12345678",
      ["fullName", "ignore"],
      options,
    );
    expect(result?.output).not.toContain("TEL");
  });

  it("returns null for empty input", () => {
    expect(csvToVcf("", null, options)).toBeNull();
  });
});
