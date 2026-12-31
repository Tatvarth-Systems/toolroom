import { describe, expect, it } from "vitest";

import { REAGENTS } from "../_kit/reagents";
import { GROUP_BY_NAME, GROUPS, ruleOf, SPECIALS, type Group } from "./groups";
import {
  compare,
  findConflicts,
  planPlaces,
  readItems,
  type Placed,
} from "./logic";

/** Reads names that must all be known. */
const place = (...names: string[]): Placed[] =>
  readItems(names.join("\n")).map(({ group, ...item }) => {
    if (!group) throw new Error(`No group for ${item.name}`);
    return { ...item, group };
  });

/** Compares two chemicals by name. */
const levelOf = (one: string, other: string) => {
  const [first, second] = place(one, other);
  return compare(first, second)?.level;
};

describe("groups", () => {
  it("follows the X marks of Georgia Tech's matrix", () => {
    const apart: [Group, Group[]][] = [
      [
        "acid",
        ["organicAcid", "base", "toxic", "toxicOrganic", "water", "solvent"],
      ],
      [
        "oxidizingAcid",
        ["organicAcid", "base", "toxic", "toxicOrganic", "water", "solvent"],
      ],
      ["organicAcid", ["base", "oxidizer", "toxic", "toxicOrganic", "water"]],
      ["base", ["toxicOrganic", "water", "solvent"]],
      ["oxidizer", ["toxicOrganic", "water", "solvent"]],
      ["toxic", ["toxicOrganic", "water", "solvent"]],
      ["toxicOrganic", ["water"]],
    ];
    for (const [one, others] of apart)
      for (const other of others) {
        expect(ruleOf(one, other)?.level, `${one} ${other}`).toBe("apart");
        expect(ruleOf(other, one)?.level).toBe("apart");
      }
  });

  it("asks about reagents it can't place", () => {
    const missing = REAGENTS.filter(
      ({ name }) => !GROUP_BY_NAME.has(name.toLowerCase()),
    ).map(({ name }) => name);
    expect(missing).toEqual([
      "Hydroxylamine hydrochloride",
      "Iron(III) chloride",
      "Iron(III) chloride hexahydrate",
      "Tin(II) chloride dihydrate",
      "Zinc chloride",
    ]);
  });

  it("never calls anything safe", () => {
    const names = Object.keys(GROUPS) as Group[];
    const reasons = [
      ...SPECIALS.map(({ reason }) => reason),
      ...names.flatMap((one) =>
        names.map((other) => ruleOf(one, other)?.reason ?? ""),
      ),
      ...Object.values(GROUPS),
    ];
    for (const reason of reasons) expect(reason).not.toMatch(/\bsafe/i);
  });
});

describe("compare", () => {
  it("knows the classic bad pairs", () => {
    const pairs = [
      ["Bleach", "HCl"],
      ["Bleach", "Ammonia"],
      ["Nitric acid", "Acetone"],
      ["Nitric acid", "Glacial acetic acid"],
      ["Sodium cyanide", "Citric acid"],
      ["Potassium permanganate", "Glycerol"],
      ["Potassium permanganate", "Sulphuric acid"],
      ["Sodium metabisulfite", "Hydrochloric acid"],
      ["Ammonia", "Iodine"],
      ["Chloroform", "Sodium hydroxide"],
      ["Oxygen", "Acetylene"],
      ["Sodium metal", "Water"],
      ["Ammonium nitrate", "Bleaching powder"],
    ];
    for (const [one, other] of pairs)
      expect(levelOf(one, other), `${one} ${other}`).toBe("apart");
  });

  it("keeps apart what reacts although the groups look harmless", () => {
    const pairs = [
      ["Sodium metal", "Methanol"],
      ["Sodium metal", "Chloroform"],
      ["Lithium aluminium hydride", "Ethanol"],
      ["Sodium metal", "Thionyl chloride"],
      ["Oxygen", "Sodium metal"],
      ["Potassium chlorate", "Ammonium chloride"],
      ["Potassium chlorate", "Ammonium nitrate"],
      ["Potassium permanganate", "Ammonium sulfate"],
      ["Sodium azide", "Lead nitrate"],
      ["Sodium azide", "Copper sulfate"],
      ["Sodium azide", "Bleach"],
      ["Hydrogen peroxide", "Mercury"],
      ["Hydrogen peroxide", "Silver nitrate"],
      ["Ammonia", "Mercury"],
      ["Acetylene", "Copper sulfate"],
      ["Calcium oxide", "Water"],
      ["Sodium nitrite", "Potassium thiocyanate"],
      ["Potassium permanganate", "Sodium metabisulfite"],
      ["Nitric acid", "Urea"],
      ["Sodium chlorate", "Glycine"],
      ["White phosphorus", "Butyllithium"],
      ["Butyllithium", "Water"],
      ["Perchloric acid", "Sulfuric acid"],
    ];
    for (const [one, other] of pairs) {
      expect(levelOf(one, other), `${one} ${other}`).toBe("apart");
      expect(levelOf(other, one), `${other} ${one}`).toBe("apart");
    }
    expect(levelOf("Nitric acid", "Hydrogen peroxide")).toBe("tray");
    expect(levelOf("Sodium hydroxide", "Ammonium chloride")).toBe("tray");
  });

  it("lets white phosphorus stay under water", () => {
    expect(levelOf("White phosphorus", "Water")).toBeUndefined();
  });

  it("gives each strong acid its own reason with permanganate", () => {
    const reasons = [
      ["Hydrochloric acid", /^Hydrochloric acid gives off chlorine/],
      ["Sulphuric acid", /^Concentrated sulfuric acid/],
      ["Nitric acid", /^Strong acid makes/],
    ] as const;
    for (const [acid, reason] of reasons) {
      const [first, second] = place(acid, "Potassium permanganate");
      expect(compare(first, second)).toMatchObject({ level: "apart" });
      expect(compare(second, first)?.reason).toMatch(reason);
    }
  });

  it("asks for trays where leaks must not meet", () => {
    expect(levelOf("Hydrochloric acid", "Nitric acid")).toBe("tray");
    expect(levelOf("Sodium hydroxide", "Hydrogen peroxide")).toBe("tray");
  });

  it("finds nothing for plain pairs", () => {
    expect(levelOf("Sodium chloride", "Potassium chloride")).toBeUndefined();
    expect(levelOf("Acetone", "Methanol")).toBeUndefined();
  });
});

describe("readItems", () => {
  it("reads strengths, other names and repeats", () => {
    expect(
      readItems("Conc. sulphuric acid 98%\nsulfuric acid\nThing X").map(
        ({ group }) => group,
      ),
    ).toEqual(["acid", undefined]);
  });
});

describe("planPlaces", () => {
  it("never puts a pair together that has to stay apart", () => {
    const items = place(
      "Hydrochloric acid",
      "Nitric acid",
      "Sodium hydroxide",
      "Acetone",
      "Methanol",
      "Potassium permanganate",
      "Sodium chloride",
      "Bleach",
      "Acetic acid",
    );
    const conflicts = findConflicts(items);
    const places = planPlaces(items, conflicts);
    expect(places.flat()).toHaveLength(items.length);
    for (const one of places)
      expect(
        findConflicts(one).filter(({ level }) => level === "apart"),
      ).toEqual([]);
    expect(places.length).toBeLessThanOrEqual(5);
  });
});
