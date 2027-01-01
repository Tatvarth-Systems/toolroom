import { describe, expect, it } from "vitest";

import { headerKey, mergeCsv, type MergeOptions } from "./logic";

const options: MergeOptions = {
  mode: "names",
  hasHeader: true,
  looseNames: true,
  sourceColumn: false,
};

const pune = {
  name: "pune.csv",
  text: "Name,Email,Phone\nAsha,asha@example.com,98450",
};
const delhi = {
  name: "delhi.csv",
  text: "email;name;city\nneha@example.com;Neha;Delhi",
};

describe("mergeCsv", () => {
  it("keeps two columns of one file whose names only differ in spaces", () => {
    const { headers, rows } = mergeCsv(
      [
        {
          name: "a.csv",
          text: "Phone 1,Phone-1,Order ID,order_id\n11,22,33,44",
        },
      ],
      { mode: "names", hasHeader: true, looseNames: true, sourceColumn: false },
    );
    expect(headers).toEqual(["Phone 1", "Phone-1", "Order ID", "order_id"]);
    expect(rows).toEqual([["11", "22", "33", "44"]]);
  });

  it("lines columns up by name, whatever their order, case or separator", () => {
    expect(mergeCsv([pune, delhi], options)).toEqual({
      headers: ["Name", "Email", "Phone", "city"],
      rows: [
        ["Asha", "asha@example.com", "98450", ""],
        ["Neha", "neha@example.com", "", "Delhi"],
      ],
      files: [
        { name: "pune.csv", rows: 1, delimiter: ",", missing: ["city"] },
        { name: "delhi.csv", rows: 1, delimiter: ";", missing: ["Phone"] },
      ],
    });
  });

  it("keeps differently spelled headers apart when matching exactly", () => {
    expect(
      mergeCsv([pune, delhi], { ...options, looseNames: false }).headers,
    ).toEqual(["Name", "Email", "Phone", "email", "name", "city"]);
  });

  it("stacks by position and adds the source file name", () => {
    expect(
      mergeCsv([pune, delhi], {
        ...options,
        mode: "position",
        sourceColumn: true,
      }),
    ).toMatchObject({
      headers: ["Name", "Email", "Phone", "Source file"],
      rows: [
        ["Asha", "asha@example.com", "98450", "pune.csv"],
        ["neha@example.com", "Neha", "Delhi", "delhi.csv"],
      ],
    });
  });

  it("stacks files without headers", () => {
    expect(
      mergeCsv(
        [
          { name: "a", text: "1,2" },
          { name: "b", text: "3" },
        ],
        { ...options, hasHeader: false },
      ),
    ).toMatchObject({
      headers: null,
      rows: [
        ["1", "2"],
        ["3", ""],
      ],
    });
  });

  it("handles no files", () => {
    expect(mergeCsv([], options)).toEqual({ headers: [], rows: [], files: [] });
  });
});

describe("headerKey", () => {
  it("ignores case, spaces and punctuation when loose", () => {
    expect(headerKey(" E_Mail ", true)).toBe(headerKey("email", true));
    expect(headerKey("Email", false)).not.toBe(headerKey("email", false));
  });
});
