import { describe, expect, it } from "vitest";

import { writeCsv } from "@/tools/data/_table/csv";

import { roughMeasure } from "../_kit/draw";
import {
  chartRows,
  drawChart,
  exampleChart,
  moveMember,
  outline,
  readPasted,
  removeMember,
  restoreChart,
  teamBelow,
  type Chart,
} from "./logic";

const chart = exampleChart();
/** Finds the boss of someone by name. */
const bossOf = (members: Chart["members"], name: string) => {
  const boss = members.find((member) => member.name === name)?.boss;
  return members.find(({ id }) => id === boss)?.name ?? "";
};

describe("readPasted", () => {
  it("reads headings in any order and names in any case", () => {
    const { members, notes } = readPasted(
      "Reports To\tDesignation\tEmployee Name\n\tOwner\tAsha Rao\nasha  rao\tCook\tBilal",
    );
    expect(notes).toEqual([]);
    expect(bossOf(members, "Bilal")).toBe("Asha Rao");
    expect(members[1].title).toBe("Cook");
  });

  it("uses employee numbers when bosses are given by number", () => {
    const { members } = readPasted(
      "Emp ID,Name,Manager ID,Department\n7,Asha,,A\n8,Asha,7,A\n9,Bilal,8,B",
    );
    expect(members.map(({ boss }) => boss)).toEqual(["", "1", "2"]);
  });

  it("reads a plain list without headings", () => {
    const { members } = readPasted("Asha,Owner\nBilal,Cook,Asha,Kitchen");
    expect(members[1]).toMatchObject({
      title: "Cook",
      team: "Kitchen",
      boss: "1",
    });
  });

  it("says who is missing, who is there twice and who goes in circles", () => {
    expect(readPasted("Name,Manager\nBilal,Zoya").notes[0]).toContain("Zoya");
    expect(
      readPasted("Name,Manager\nAsha,\nAsha,\nBilal,Asha").notes[0],
    ).toContain("More than one");
    const { members, notes } = readPasted(
      "Name,Manager\nA1,B1\nB1,C1\nC1,A1\nD1,A1",
    );
    expect(notes[0]).toContain("circle");
    expect(outline(members)).toHaveLength(4);
  });

  it("reads its own export again", () => {
    const { members } = readPasted(writeCsv(chartRows(chart.members)));
    expect(
      outline(members).map(({ member, level }) => [member.name, level]),
    ).toEqual(
      outline(chart.members).map(({ member, level }) => [member.name, level]),
    );
  });
});

describe("changing the chart", () => {
  it("moves a team up when its boss leaves", () => {
    const next = removeMember(chart.members, "3");
    expect(bossOf(next, "Gita Joshi")).toBe("Asha Rao");
    expect(outline(next)).toHaveLength(chart.members.length - 1);
  });

  it("changes the order among colleagues only", () => {
    const names = (members: Chart["members"]) =>
      outline(members)
        .filter(({ level }) => level === 1)
        .map(({ member }) => member.name);
    expect(names(moveMember(chart.members, "3", -1))).toEqual([
      "Charu Mehta",
      "Bilal Khan",
      "Dev Nair",
    ]);
    expect(names(moveMember(chart.members, "2", -1))).toEqual(
      names(chart.members),
    );
  });

  it("finds everyone below someone", () => {
    expect(teamBelow(chart.members, "3").size).toBe(5);
  });
});

describe("drawChart", () => {
  /** Reads where the boxes are. */
  const boxes = (svg: string) =>
    [
      ...svg.matchAll(
        /<rect x="([\d.]+)" y="([\d.]+)" width="172" height="([\d.]+)"/g,
      ),
    ].map(([, x, y, height]) => ({
      x: Number(x),
      y: Number(y),
      height: Number(height),
    }));

  it.each([true, false])(
    "draws every box once without overlap (stacked: %s)",
    (isStacked) => {
      const { svg, width, height } = drawChart(
        { ...chart, isStacked },
        roughMeasure,
      );
      const all = boxes(svg);
      expect(all).toHaveLength(chart.members.length);
      for (const [index, a] of all.entries()) {
        expect(a.x).toBeGreaterThanOrEqual(0);
        expect(a.x + 172).toBeLessThanOrEqual(width);
        expect(a.y + a.height).toBeLessThanOrEqual(height);
        for (const b of all.slice(index + 1))
          expect(
            Math.abs(a.x - b.x) >= 172 || Math.abs(a.y - b.y) >= a.height,
          ).toBe(true);
      }
    },
  );

  it("draws one part of the company", () => {
    expect(boxes(drawChart(chart, roughMeasure, "3").svg)).toHaveLength(5);
  });

  it("survives a long chain and an empty chart", () => {
    const members = Array.from({ length: 400 }, (_, index) => ({
      id: String(index + 1),
      name: `N${index}`,
      title: "",
      team: "",
      boss: index ? String(index) : "",
    }));
    expect(
      boxes(drawChart({ ...chart, members }, roughMeasure).svg),
    ).toHaveLength(400);
    expect(drawChart({ ...chart, members: [] }, roughMeasure).svg).not.toMatch(
      /NaN|Infinity/,
    );
  });
});

describe("restoreChart", () => {
  it("opens its own work unchanged, and breaks circles in a changed file", () => {
    expect(restoreChart(JSON.parse(JSON.stringify(chart)))).toEqual(chart);
    expect(restoreChart({ people: [] })).toBeUndefined();
    const damaged = restoreChart({
      members: [{ id: "1", boss: "2" }, { id: "2", boss: "1" }, { id: "2" }],
    });
    expect(outline(damaged?.members ?? [])).toHaveLength(2);
  });
});
