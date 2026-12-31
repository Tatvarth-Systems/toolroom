import { findByCase, findByName, REAGENTS } from "../_kit/reagents";
import {
  ALSO,
  GROUP_BY_NAME,
  ruleOf,
  SPECIALS,
  type Group,
  type Level,
  type Rule,
} from "./groups";

export type Item = {
  /** Name as typed. */
  name: string;
  /** Name in our list, in small letters; the typed one if it isn't there. */
  key: string;
  /** Group found by the name. */
  group?: Group;
};

/** Most chemicals compared at once. */
export const MOST = 60;

/** Other names that people write on bottles. */
const ALIASES: Readonly<Record<string, string>> = {
  bleach: "sodium hypochlorite",
  "bleaching powder": "calcium hypochlorite",
  ether: "diethyl ether",
  thf: "tetrahydrofuran",
  mek: "methyl ethyl ketone",
  "sodium metal": "sodium",
  "potassium metal": "potassium",
  "lithium metal": "lithium",
  "n-hexane": "hexane",
  "lead nitrate": "lead(ii) nitrate",
  "ammonium hydroxide": "ammonia",
  "hydrogen gas": "hydrogen",
  "oxygen gas": "oxygen",
};

/** Reads a list of chemicals, one on a line, and looks up the group of each. */
export const readItems = (text: string): Item[] => {
  const seen = new Set<string>();
  return text
    .split(/[\n;]/)
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((name) => {
      const typed = name
        .toLowerCase()
        .replaceAll("sulph", "sulf")
        .replaceAll("aluminum", "aluminium")
        // "Sulfuric acid 98%" and "0.1 N HCl" are found without their strength.
        .replace(
          /\(?\b\d+(?:[.,]\d+)?\s*(?:%|n\b|m\b)\)?|^(?:conc(?:entrated)?|dil(?:ute)?)\.?\s+/g,
          " ",
        )
        .replace(/\s+/g, " ")
        .trim();
      const alias = ALIASES[typed] ?? typed;
      const formula = findByCase(alias);
      const reagent =
        findByName(alias) ?? REAGENTS.find((one) => one.formula === formula);
      const key = (reagent?.name ?? alias).toLowerCase();
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ name, key, group: GROUP_BY_NAME.get(key) }];
    })
    .slice(0, MOST);
};

export type Placed = Item & { group: Group };
export type Conflict = Rule & { one: Placed; other: Placed };

/** Lists all groups an item belongs to. */
const groupsOf = ({ key, group }: Placed): Group[] =>
  ALSO[key] && GROUP_BY_NAME.get(key) === group ? [group, ALSO[key]] : [group];

/** Finds what two chemicals should be kept apart for, the stricter rule first. */
export const compare = (one: Placed, other: Placed): Rule | undefined => {
  const special = SPECIALS.filter((rule) =>
    [
      [one, other],
      [other, one],
    ].some(
      ([first, second]) =>
        rule.one.test(first.key) &&
        (rule.other.test(second.key) || rule.groups?.includes(second.group)),
    ),
  );
  const general = groupsOf(one).flatMap((first) =>
    groupsOf(other).map((second) => ruleOf(first, second)),
  );
  const rules = [...special, ...general].filter((rule) => rule !== undefined);
  const rule = rules.find(({ level }) => level === "apart") ?? rules[0];
  return rule && { level: rule.level, reason: rule.reason };
};

/** Compares every pair; those that need another cupboard come first. */
export const findConflicts = (items: readonly Placed[]): Conflict[] => {
  const all = items.flatMap((one, index) =>
    items.slice(index + 1).flatMap((other) => {
      const rule = compare(one, other);
      return rule ? [{ ...rule, one, other }] : [];
    }),
  );
  const order: Record<Level, number> = { apart: 0, tray: 1 };
  return all.sort((a, b) => order[a.level] - order[b.level]);
};

/** Sorts chemicals into few places so that no pair in one place has to be kept apart. */
export const planPlaces = (
  items: readonly Placed[],
  conflicts: readonly Conflict[],
): Placed[][] => {
  const enemies = new Map(items.map(({ key }) => [key, new Set<string>()]));
  for (const { level, one, other } of conflicts)
    if (level === "apart") {
      enemies.get(one.key)?.add(other.key);
      enemies.get(other.key)?.add(one.key);
    }
  const sorted = [...items].sort(
    (one, other) =>
      (enemies.get(other.key)?.size ?? 0) - (enemies.get(one.key)?.size ?? 0),
  );
  const places: Placed[][] = [];
  for (const item of sorted) {
    const fitting = places.filter((place) =>
      place.every(({ key }) => !enemies.get(item.key)?.has(key)),
    );
    // A place that already holds the same group is easier to label and to keep to.
    const place =
      fitting.find((one) => one.some(({ group }) => group === item.group)) ??
      fitting[0];
    if (place) place.push(item);
    else places.push([item]);
  }
  return places;
};
