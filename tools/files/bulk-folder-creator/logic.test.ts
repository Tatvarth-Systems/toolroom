import { describe, expect, it } from "vitest";

import { expandName, planFolders } from "./logic";

/** Lists the folders made from a list. */
const folders = (list: string, inside = "") =>
  planFolders(list, inside).folders;

describe("expandName", () => {
  it("fills in numbers and months", () => {
    expect(expandName("Week {1-3}")).toEqual(["Week 1", "Week 2", "Week 3"]);
    expect(expandName("{08-10}")).toEqual(["08", "09", "10"]);
    expect(expandName("{2-1}{a}")).toEqual(["2{a}", "1{a}"]);
    expect(expandName("{months}")[2]).toBe("03 March");
    expect(expandName("{1-2}.{1-2}")).toEqual(["1.1", "1.2", "2.1", "2.2"]);
  });
});

describe("planFolders", () => {
  it("reads lines, slashes and columns of a spreadsheet", () => {
    expect(folders("Asha\n\nRavi/2026\nClients\tMehta\nC:\\Work\\New")).toEqual(
      [
        "Asha",
        "Ravi",
        "Ravi/2026",
        "Clients",
        "Clients/Mehta",
        "Work",
        "Work/New",
      ],
    );
  });

  it("reads indented lists with spaces, tabs or bullets", () => {
    const wanted = ["A", "A/B", "A/B/C", "A/D", "E"];
    expect(folders("A\n  B\n    C\n  D\nE")).toEqual(wanted);
    expect(folders("A\n\tB\n\t\tC\n\tD\nE")).toEqual(wanted);
    expect(folders("- A\n  - B\n    - C\n  - D\n- E")).toEqual(wanted);
  });

  it("reads a drawn tree", () => {
    expect(folders("Trip/\n├── Day 1/\n│   └── Photos/\n└── Day 2/")).toEqual([
      "Trip",
      "Trip/Day 1",
      "Trip/Day 1/Photos",
      "Trip/Day 2",
    ]);
  });

  it("puts subfolders into the lowest folders", () => {
    expect(folders("Client {1-2}\nX/Y", "In\nOut/Sent")).toEqual([
      "Client 1",
      "Client 2",
      "X",
      "X/Y",
      "Client 1/In",
      "Client 1/Out",
      "Client 1/Out/Sent",
      "Client 2/In",
      "Client 2/Out",
      "Client 2/Out/Sent",
      "X/Y/In",
      "X/Y/Out",
      "X/Y/Out/Sent",
    ]);
  });

  it("puts folders into every folder of a range above", () => {
    expect(folders("Q{1-2}\n  Bills")).toEqual([
      "Q1",
      "Q2",
      "Q1/Bills",
      "Q2/Bills",
    ]);
  });

  it("corrects names, joins equal ones and can't leave its place", () => {
    const plan = planFolders("a?\nCON\nDocs\ndocs/x\n../up", "");
    expect(plan.folders).toEqual(["a_", "_CON", "Docs", "Docs/x", "up"]);
    expect(plan.changed).toContainEqual({ from: "a?", to: "a_" });
  });

  it("stops at a sensible number", () => {
    expect(planFolders("{1-999999999}", "").tooMany).toBe(true);
    expect(planFolders("{1-200}/{1-200}", "").tooMany).toBe(true);
    expect(planFolders("{1-200}", "{1-200}").tooMany).toBe(true);
    expect(planFolders("{1-100}", "{1-100}").folders).toHaveLength(10_100);
  });
});
