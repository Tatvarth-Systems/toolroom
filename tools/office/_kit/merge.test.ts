import { describe, expect, it } from "vitest";

import {
  checkFields,
  fillText,
  findFields,
  lookupIn,
  readList,
  toList,
} from "./merge";

const LIST = readList(
  "First Name\tSalary\tFrom\nAsha\t125000\t01/04/2027\nBilal\t\t",
);

describe("readList", () => {
  it("takes headings from the first row", () => {
    expect(LIST.columns).toEqual(["First Name", "Salary", "From"]);
    expect(LIST.rows).toHaveLength(2);
  });
  it("reads plain names, also with commas, without a heading", () => {
    expect(readList("Asha Rao\nKhan, Bilal\n\n")).toEqual({
      columns: ["Name"],
      rows: [["Asha Rao"], ["Khan, Bilal"]],
    });
    expect(readList("Name\nAsha").rows).toEqual([["Asha"]]);
  });
  it("reads CSV, names empty headings and turns Excel dates around", () => {
    expect(readList("Name,City\nAsha,Pune").rows).toEqual([["Asha", "Pune"]]);
    expect(
      toList([
        ["Name", ""],
        ["Asha", "2027-01-04"],
      ]),
    ).toEqual({
      columns: ["Name", "Column 2"],
      rows: [["Asha", "04/01/2027"]],
    });
    expect(readList(" ").rows).toEqual([]);
  });
});

describe("fillText", () => {
  const lookup = lookupIn(LIST, LIST.rows[0]);
  it("fills fields in both spellings and with formats", () => {
    expect(fillText("Dear {{first_name}} / «First Name»", lookup)).toBe(
      "Dear Asha / Asha",
    );
    expect(fillText("{{First Name|upper}} {{Salary|rupees}}", lookup)).toBe(
      "ASHA ₹1,25,000",
    );
    expect(fillText("{{Salary|words}}, {{From|date}}", lookup)).toBe(
      "Rupees One Lakh Twenty Five Thousand Only, 1 April 2027",
    );
  });
  it("leaves unknown fields and empties blank ones", () => {
    expect(fillText("{{Nobody}}", lookup)).toBe("{{Nobody}}");
    expect(
      fillText(
        "[{{Salary|rupees}}{{From|date}}]",
        lookupIn(LIST, LIST.rows[1]),
      ),
    ).toBe("[]");
  });
  it("doesn't fill what a value brings along", () => {
    expect(
      fillText(
        "{{A}}{{B}}",
        lookupIn({ columns: ["A", "B"] }, ["{{B}}", "$&"]),
      ),
    ).toBe("{{B}}$&");
  });
  it("finds places", () => {
    expect(findFields("a {{ X | Upper }}")).toEqual([
      { start: 2, end: 17, name: "X", format: "upper" },
    ]);
  });
});

describe("checkFields", () => {
  it("finds fields without a column and empty cells", () => {
    expect(checkFields(["Salary", "City", "salary"], LIST)).toEqual({
      missing: ["City"],
      empty: [{ name: "salary", rows: [2] }],
    });
  });
});
