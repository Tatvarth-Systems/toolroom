import { describe, expect, it } from "vitest";

import {
  contactsToRows,
  decodeQuotedPrintable,
  guardCell,
  normaliseDate,
  parseLine,
  parseVcf,
  unfold,
} from "./logic";

const V3 = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "FN:Asha Rao",
  "N:Rao;Asha;;Dr.;",
  "ORG:Rao Clinic;Front desk",
  "TITLE:Doctor",
  "TEL;TYPE=CELL,PREF:+91 98450 12345",
  "TEL;TYPE=WORK,VOICE:080 2222 3333",
  "item1.TEL:+91 90000 11111",
  "item1.X-ABLabel:_$!<Assistant>!$_",
  "EMAIL;TYPE=INTERNET,HOME:asha@example.com",
  "ADR;TYPE=WORK:;;12 MG Road\\nFloor 2;Bengaluru;Karnataka;560001;India",
  "NOTE:Prefers calls\\, not texts",
  "BDAY:1990-05-21",
  "CATEGORIES:Family,Doctors",
  "URL:https://example.com",
  "END:VCARD",
].join("\r\n");

const V21 = [
  "BEGIN:VCARD",
  "VERSION:2.1",
  "N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:;=E0=A4=B0=E0=A4=BE=E0=A4=AE;;;",
  "FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=E0=A4=B0=E0=A4=BE=E0=A4=AE=",
  "=20Kumar",
  "TEL;CELL;PREF:9876543210",
  "TEL;HOME:022-2345 6789",
  "END:VCARD",
].join("\n");

const V4 = [
  "BEGIN:VCARD",
  "VERSION:4.0",
  "FN:Li Wei",
  'TEL;VALUE=uri;TYPE="voice,cell":tel:+65-6123-4567',
  "EMAIL;TYPE=work:li@",
  " example.com",
  "BDAY:--0412",
  "END:VCARD",
].join("\n");

describe("parseVcf", () => {
  it("keeps spaces and semicolons in quoted-printable text", () => {
    const [contact] = parseVcf(
      [
        "BEGIN:VCARD",
        "VERSION:2.1",
        "N;ENCODING=QUOTED-PRINTABLE:Rao=3B Sons;Asha;;;",
        "NOTE;ENCODING=QUOTED-PRINTABLE:Hello there=",
        " world",
        "TITLE;QUOTED-PRINTABLE;CHARSET=UTF-8:=E0=A4=B0=E0=A4=BE=",
        "=E0=A4=AE",
        "BDAY;value=date;X-APPLE-OMIT-YEAR=1604:1604-05-21",
        "END:VCARD",
      ].join("\r\n"),
    );
    expect(contact).toMatchObject({
      last: "Rao; Sons",
      first: "Asha",
      note: "Hello there world",
      title: "राम",
      birthday: "--05-21",
    });
  });

  it("reads a vCard 3.0 contact with Apple labels, escapes and structured fields", () => {
    const [asha] = parseVcf(V3);
    expect(asha).toMatchObject({
      fullName: "Asha Rao",
      first: "Asha",
      last: "Rao",
      prefix: "Dr.",
      organization: "Rao Clinic",
      department: "Front desk",
      title: "Doctor",
      note: "Prefers calls, not texts",
      birthday: "1990-05-21",
      groups: ["Family", "Doctors"],
    });
    expect(asha.phones).toEqual([
      { value: "+91 98450 12345", types: ["cell"] },
      { value: "080 2222 3333", types: ["work"] },
      { value: "+91 90000 11111", types: ["assistant"] },
    ]);
    expect(asha.emails).toEqual([
      { value: "asha@example.com", types: ["home"] },
    ]);
    expect(asha.addresses[0]).toMatchObject({
      street: "12 MG Road\nFloor 2",
      city: "Bengaluru",
      postcode: "560001",
    });
  });

  it("reads vCard 2.1 with quoted-printable Hindi and bare types", () => {
    const [ram] = parseVcf(V21);
    expect(ram.fullName).toBe("राम Kumar");
    expect(ram.first).toBe("राम");
    expect(ram.phones).toEqual([
      { value: "9876543210", types: ["cell"] },
      { value: "022-2345 6789", types: ["home"] },
    ]);
  });

  it("reads vCard 4.0 with tel: URIs, quoted types and folded lines", () => {
    const [li] = parseVcf(V4);
    expect(li.phones).toEqual([{ value: "+65-6123-4567", types: ["cell"] }]);
    expect(li.emails[0].value).toBe("li@example.com");
    expect(li.birthday).toBe("--04-12");
  });

  it("reads many contacts and builds a name when FN is missing", () => {
    const contacts = parseVcf(
      `${V3}\n${V21}\nBEGIN:VCARD\nN:Shah;Neel;;;\nEND:VCARD`,
    );
    expect(contacts).toHaveLength(3);
    expect(contacts[2].fullName).toBe("Neel Shah");
  });
});

describe("contactsToRows", () => {
  const contacts = parseVcf(`${V3}\n${V21}`);

  it("joins several numbers into one cell in the simple layout", () => {
    const [header, asha] = contactsToRows(contacts, {
      layout: "simple",
      dropEmpty: true,
    });
    expect(header).toEqual([
      "Full name",
      "Prefix",
      "First name",
      "Last name",
      "Phone",
      "Email",
      "Organization",
      "Department",
      "Title",
      "Birthday",
      "Notes",
      "Groups",
      "Address",
      "Website",
    ]);
    expect(asha[header.indexOf("Phone")]).toBe(
      "+91 98450 12345 (cell); 080 2222 3333 (work); +91 90000 11111 (assistant)",
    );
    expect(asha[header.indexOf("Address")]).toBe(
      "12 MG Road, Floor 2, Bengaluru, Karnataka 560001, India",
    );
  });

  it("uses numbered columns in the columns layout", () => {
    const [header, , ram] = contactsToRows(contacts, {
      layout: "columns",
      dropEmpty: true,
    });
    expect(header.slice(4, 10)).toEqual([
      "Phone 1",
      "Phone 1 type",
      "Phone 2",
      "Phone 2 type",
      "Phone 3",
      "Phone 3 type",
    ]);
    expect(header).toContain("Address 1 city");
    expect(ram[header.indexOf("Phone 2")]).toBe("022-2345 6789");
  });

  it("keeps every column when asked", () => {
    expect(
      contactsToRows(contacts, { layout: "simple", dropEmpty: false })[0],
    ).toHaveLength(17);
  });
});

describe("helpers", () => {
  it("guards formulas but leaves phone numbers alone", () => {
    expect(guardCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(guardCell("+91 98450 12345")).toBe("+91 98450 12345");
    expect(guardCell("+91 98450 12345 (cell); 080 2222 3333 (work)")).toBe(
      "+91 98450 12345 (cell); 080 2222 3333 (work)",
    );
    expect(guardCell("-2+3+cmd|' /C calc'!A0")).toBe("'-2+3+cmd|' /C calc'!A0");
    expect(guardCell("-SUM(A1)")).toBe("'-SUM(A1)");
  });

  it("unfolds continuation lines", () => {
    expect(unfold("NOTE:a\r\n  b\r\n\tc\r\nFN:x")).toEqual([
      "NOTE:a bc",
      "FN:x",
    ]);
  });

  it("decodes quoted-printable in other character sets", () => {
    expect(decodeQuotedPrintable("Jos=E9", "iso-8859-1")).toBe("José");
  });

  it("splits a line, keeping colons inside quoted parameters", () => {
    expect(parseLine('item2.URL;LABEL="a:b":https://x.in')).toMatchObject({
      group: "item2",
      name: "URL",
      value: "https://x.in",
    });
  });

  it("normalises vCard dates", () => {
    expect(normaliseDate("19900521")).toBe("1990-05-21");
    expect(normaliseDate("1990-05-21T00:00:00Z")).toBe("1990-05-21");
    expect(normaliseDate("May 21")).toBe("May 21");
  });
});
