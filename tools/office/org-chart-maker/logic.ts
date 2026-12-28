import { parseCsv } from "@/tools/data/_table/csv";

import {
  colorOf,
  makeDrawing,
  MUTED,
  rectAt,
  textAt,
  wrapText,
  type Drawing,
  type Measure,
} from "../_kit/draw";
import { fields, list, text, whole } from "../_kit/work";

export type Member = {
  id: string;
  /** Blank for a post that is still open. */
  name: string;
  title: string;
  team: string;
  /** Id of the person they report to; blank at the top. */
  boss: string;
};

export type Chart = {
  title: string;
  members: Member[];
  /** Puts people without reports under each other, which keeps the chart narrow. */
  isStacked: boolean;
  colorBy: "team" | "level" | "none";
  /** Colour used when boxes aren't told apart. */
  color: number;
};

export const MOST_MEMBERS = 400;

/** Lists the people who report to each person, in the order of the list; those at the top are under "". */
export const reportsOf = (
  members: readonly Member[],
): ReadonlyMap<string, Member[]> => {
  const ids = new Set(members.map(({ id }) => id));
  const groups = new Map<string, Member[]>();
  for (const member of members) {
    const boss = ids.has(member.boss) ? member.boss : "";
    const group = groups.get(boss);
    if (group) group.push(member);
    else groups.set(boss, [member]);
  }
  return groups;
};

/** Lists a person and everyone below them. */
export const teamBelow = (
  members: readonly Member[],
  id: string,
): ReadonlySet<string> => {
  const groups = reportsOf(members);
  const found = new Set([id]);
  for (const boss of found)
    for (const member of groups.get(boss) ?? []) found.add(member.id);
  return found;
};

export type OutlineRow = { member: Member; level: number; reports: number };

/** Lists everyone from the top down, each boss followed by their team. */
export const outline = (members: readonly Member[]): OutlineRow[] => {
  const groups = reportsOf(members);
  const rows: OutlineRow[] = [];
  /** Adds the people under someone. */
  const add = (boss: string, level: number) => {
    for (const member of groups.get(boss) ?? []) {
      rows.push({ member, level, reports: groups.get(member.id)?.length ?? 0 });
      add(member.id, level + 1);
    }
  };
  add("", 0);
  return rows;
};

/** Takes a person out; their team moves up to the next boss. */
export const removeMember = (
  members: readonly Member[],
  id: string,
): Member[] => {
  const boss = members.find((member) => member.id === id)?.boss ?? "";
  return members
    .filter((member) => member.id !== id)
    .map((member) => (member.boss === id ? { ...member, boss } : member));
};

/** Moves a person before or after the colleague next to them. */
export const moveMember = (
  members: readonly Member[],
  id: string,
  by: -1 | 1,
): Member[] => {
  const group =
    [...reportsOf(members).values()].find((entries) =>
      entries.some((member) => member.id === id),
    ) ?? [];
  const other = group[group.findIndex((member) => member.id === id) + by];
  if (!other) return [...members];
  const next = [...members];
  const [a, b] = [id, other.id].map((entry) =>
    next.findIndex((member) => member.id === entry),
  );
  [next[a], next[b]] = [next[b], next[a]];
  return next;
};

/** Returns what to call someone. */
export const callName = ({ name, title }: Member): string =>
  name.trim() || (title.trim() ? `Open: ${title.trim()}` : "Open position");

const HEADINGS = {
  id: /^(emp(loyee)?[ _.]*)?(id|no\.?|number|code)$/i,
  boss: /manager|report|boss|supervisor|parent/i,
  title: /title|designation|role|position|job/i,
  team: /team|dep(artmen)?t|division|function|unit/i,
  name: /name|employee|person/i,
} as const;
type Column = keyof typeof HEADINGS;

export type ReadPeople = { members: Member[]; notes: string[] };

/** Makes a name easy to compare. */
const plain = (name: string): string =>
  name.trim().toLowerCase().replace(/\s+/g, " ");

/** Reads people from rows: with headings in any order, or as name, title, reports to, team. */
export const readPeople = (
  rows: readonly (readonly string[])[],
): ReadPeople => {
  const filled = rows.filter((row) => row.some((cell) => cell.trim()));
  const notes: string[] = [];
  if (!filled.length) return { members: [], notes };
  const columns: Partial<Record<Column, number>> = {};
  for (const [id, pattern] of Object.entries(HEADINGS) as [Column, RegExp][]) {
    const index = filled[0].findIndex(
      (cell, column) =>
        pattern.test(cell.trim()) && !Object.values(columns).includes(column),
    );
    if (index >= 0) columns[id] = index;
  }
  const hasHeadings =
    columns.name !== undefined &&
    (columns.boss !== undefined || columns.title !== undefined);
  const used: Partial<Record<Column, number>> = hasHeadings
    ? columns
    : { name: 0, title: 1, boss: 2, team: 3 };
  const body = filled.slice(hasHeadings ? 1 : 0);
  if (body.length > MOST_MEMBERS)
    notes.push(`Only the first ${MOST_MEMBERS} people were read.`);
  const read = body.slice(0, MOST_MEMBERS).map((row, index) => {
    /** Returns the cell of a column. */
    const cell = (id: Column) =>
      (row[used[id] ?? -1] ?? "").trim().slice(0, 120);
    return {
      code: cell("id"),
      bossText: cell("boss"),
      member: {
        id: String(index + 1),
        name: cell("name"),
        title: cell("title"),
        team: cell("team"),
        boss: "",
      },
    };
  });
  const byKey = new Map<string, string>();
  const twice = new Set<string>();
  for (const { code, member } of read)
    for (const key of new Set([plain(code), plain(member.name)])) {
      if (!key) continue;
      if (byKey.has(key)) twice.add(key);
      else byKey.set(key, member.id);
    }
  const missing = new Set<string>();
  const unclear = new Set<string>();
  for (const { bossText, member } of read) {
    if (!bossText || /^(-+|none|nil|n\/?a)$/i.test(bossText)) continue;
    const key = plain(bossText);
    const boss = byKey.get(key);
    if (boss === undefined) missing.add(bossText);
    else if (boss !== member.id) {
      member.boss = boss;
      if (twice.has(key)) unclear.add(bossText);
    }
  }
  const members = read.map(({ member }) => member);
  if (missing.size)
    notes.push(
      `Not in the list, so their teams are at the top: ${[...missing].slice(0, 5).join(", ")}${missing.size > 5 ? ` and ${missing.size - 5} more` : ""}.`,
    );
  if (unclear.size)
    notes.push(
      `More than one person is called ${[...unclear].slice(0, 5).join(", ")}. The first one was taken as the boss.`,
    );
  const freed = breakCircles(members);
  if (freed.length)
    notes.push(
      `These people report to each other in a circle and were moved to the top: ${freed.slice(0, 5).join(", ")}.`,
    );
  return { members, notes };
};

/** Reads people pasted from a spreadsheet. */
export const readPasted = (pasted: string): ReadPeople =>
  readPeople(parseCsv(pasted.replace(/^\s*\n/, "")).rows);

/** Frees one person of every circle from their boss and returns the names. */
const breakCircles = (members: readonly Member[]): string[] => {
  const byId = new Map(members.map((member) => [member.id, member]));
  const safe = new Set<string>();
  const freed: string[] = [];
  for (const member of members) {
    const path = new Set<string>();
    let current: Member | undefined = member;
    while (current && !safe.has(current.id)) {
      if (path.has(current.id)) {
        current.boss = "";
        freed.push(callName(current));
        break;
      }
      path.add(current.id);
      current = byId.get(current.boss);
    }
    path.forEach((id) => safe.add(id));
  }
  return freed;
};

/** Writes the people as rows for a spreadsheet, which this tool can read again. */
export const chartRows = (members: readonly Member[]): string[][] => {
  const byId = new Map(members.map((member) => [member.id, member]));
  return [
    ["ID", "Name", "Job title", "Team", "Reports to ID", "Reports to name"],
    ...outline(members).map(({ member }) => [
      member.id,
      member.name,
      member.title,
      member.team,
      member.boss,
      byId.get(member.boss)?.name ?? "",
    ]),
  ];
};

/** Lists the teams in the order they appear. */
export const teamsOf = (members: readonly Member[]): string[] => [
  ...new Set(members.map(({ team }) => team.trim()).filter(Boolean)),
];

const EDGE = 24;
const BOX = 172;
const GAP = 18;
const DOWN = 40;
const INDENT = 22;
const STACK_GAP = 10;
const LINK = "#a8a29e";

type Placed = {
  width: number;
  /** Middle of the box, from the left of the space. */
  middle: number;
  height: number;
  draw: (x: number, y: number) => string[];
};

/** Draws the chart, or the part under one person. */
export const drawChart = (
  chart: Chart,
  measure: Measure,
  top = "",
): Drawing => {
  const groups = reportsOf(chart.members);
  const teams = teamsOf(chart.members);
  const hasTeams = teams.length > 0;
  /** Breaks the texts of a box into lines. */
  const linesOf = (member: Member) => ({
    name: wrapText(
      member.name.trim() || "Open position",
      BOX - 20,
      13,
      2,
      measure,
      true,
    ),
    title: wrapText(member.title, BOX - 20, 11, 2, measure),
  });
  const most = chart.members.reduce((lines, member) => {
    const { name, title } = linesOf(member);
    return Math.max(lines, name.length * 16 + title.length * 14);
  }, 16);
  const boxHeight = most + 20 + (hasTeams ? 16 : 0);

  /** Draws one box. */
  const box = (member: Member, level: number, x: number, y: number) => {
    const { name, title } = linesOf(member);
    const isOpen = !member.name.trim();
    const team = member.team.trim();
    const { fill, line, ink } = colorOf(
      chart.colorBy === "level"
        ? level
        : chart.colorBy === "team"
          ? team
            ? teams.indexOf(team)
            : 7
          : chart.color,
    );
    const middle = x + BOX / 2;
    const textHeight = name.length * 16 + title.length * 14 + (team ? 16 : 0);
    let next = y + (boxHeight - textHeight) / 2;
    return [
      rectAt(
        x,
        y,
        BOX,
        boxHeight,
        isOpen ? "#fff" : fill,
        `stroke="${line}" rx="8"${isOpen ? ' stroke-dasharray="5 4"' : ""}`,
      ),
      ...name.map((words) => {
        next += 16;
        return textAt(words, middle, next - 3, {
          size: 13,
          bold: true,
          color: ink,
          anchor: "middle",
        });
      }),
      ...title.map((words) => {
        next += 14;
        return textAt(words, middle, next - 3, {
          size: 11,
          color: ink,
          anchor: "middle",
        });
      }),
      ...wrapText(team, BOX - 20, 11, 1, measure).map((words) =>
        textAt(words, middle, next + 13, {
          size: 11,
          color: MUTED,
          anchor: "middle",
        }),
      ),
    ];
  };

  /** Lays out a person with everyone below them. */
  const place = (member: Member, level: number): Placed => {
    const team = groups.get(member.id) ?? [];
    if (!team.length)
      return {
        width: BOX,
        middle: BOX / 2,
        height: boxHeight,
        draw: (x, y) => box(member, level, x, y),
      };
    const isStack =
      chart.isStacked &&
      team.length > 1 &&
      team.every(({ id }) => !groups.has(id));
    if (isStack) {
      const step = boxHeight + STACK_GAP;
      return {
        width: BOX + INDENT,
        middle: BOX / 2,
        height: boxHeight + 16 + team.length * step - STACK_GAP,
        draw: (x, y) => {
          const spine = x + INDENT / 2;
          const first = y + boxHeight + 16;
          return [
            `<path d="M${spine} ${y + boxHeight}V${first + (team.length - 1) * step + boxHeight / 2}" stroke="${LINK}" fill="none"/>`,
            ...team.flatMap((entry, index) => {
              const top = first + index * step;
              return [
                `<path d="M${spine} ${top + boxHeight / 2}h${INDENT / 2}" stroke="${LINK}" fill="none"/>`,
                ...box(entry, level + 1, x + INDENT, top),
              ];
            }),
            ...box(member, level, x, y),
          ];
        },
      };
    }
    const parts = team.map((entry) => place(entry, level + 1));
    const spots: number[] = [];
    let across = 0;
    for (const part of parts) {
      spots.push(across);
      across += part.width + GAP;
    }
    across -= GAP;
    const first = parts[0].middle;
    const last = spots[spots.length - 1] + parts[parts.length - 1].middle;
    const middle = Math.max(BOX / 2, (first + last) / 2);
    return {
      width: Math.max(across, middle + BOX / 2),
      middle,
      height: boxHeight + DOWN + Math.max(...parts.map(({ height }) => height)),
      draw: (x, y) => {
        const rail = y + boxHeight + DOWN / 2;
        const below = y + boxHeight + DOWN;
        return [
          `<path d="M${x + middle} ${y + boxHeight}V${rail}M${x + first} ${rail}H${x + last}${parts.map((part, index) => `M${x + spots[index] + part.middle} ${rail}V${below}`).join("")}" stroke="${LINK}" fill="none"/>`,
          ...parts.flatMap((part, index) => part.draw(x + spots[index], below)),
          ...box(member, level, x + middle - BOX / 2, y),
        ];
      },
    };
  };

  const start = chart.members.find(({ id }) => id === top);
  const trees = (start ? [start] : (groups.get("") ?? [])).map((member) =>
    place(member, 0),
  );
  const treeWidth =
    trees.reduce((sum, { width }) => sum + width + GAP * 2, 0) - GAP * 2;
  const title = chart.title.trim();
  const width =
    Math.max(treeWidth, title ? measure(title, 20, true) : 0, BOX) + 2 * EDGE;
  const y = EDGE + (title ? 44 : 0);
  let x = EDGE + (width - 2 * EDGE - treeWidth) / 2;
  const parts = [
    textAt(title, width / 2, EDGE + 18, {
      size: 20,
      bold: true,
      anchor: "middle",
    }),
  ];
  for (const tree of trees) {
    parts.push(...tree.draw(x, y));
    x += tree.width + GAP * 2;
  }
  return makeDrawing(
    parts,
    width,
    y + Math.max(boxHeight, ...trees.map(({ height }) => height)) + EDGE,
  );
};

/** A small company with one open post. */
export const exampleChart = (): Chart => ({
  title: "Example Foods",
  members: readPasted(`Name,Title,Reports to,Team
Asha Rao,Managing Director,,Management
Bilal Khan,Head of Sales,Asha Rao,Sales
Charu Mehta,Head of Operations,Asha Rao,Operations
Dev Nair,Accounts Manager,Asha Rao,Accounts
Esha Patil,Sales Executive,Bilal Khan,Sales
Farid Shaikh,Sales Executive,Bilal Khan,Sales
Gita Joshi,Warehouse Manager,Charu Mehta,Operations
Hari Das,Production Manager,Charu Mehta,Operations
Isha Roy,Packing,Gita Joshi,Operations
Jai Verma,Dispatch,Gita Joshi,Operations
,Accountant,Dev Nair,Accounts`).members,
  isStacked: true,
  colorBy: "team",
  color: 1,
});

/** Rebuilds a chart from saved data; undefined when it isn't one. */
export const restoreChart = (saved: unknown): Chart | undefined => {
  const data = fields(saved);
  if (!Array.isArray(data.members)) return undefined;
  const members = list(data.members, MOST_MEMBERS, (entry): Member => {
    const member = fields(entry);
    return {
      id: text(member.id, 9),
      name: text(member.name, 120),
      title: text(member.title, 120),
      team: text(member.team, 120),
      boss: text(member.boss, 9),
    };
  }).filter(
    ({ id }, index, all) =>
      /^\d+$/.test(id) && all.findIndex((other) => other.id === id) === index,
  );
  breakCircles(members);
  return {
    title: text(data.title),
    members,
    isStacked: data.isStacked !== false,
    colorBy:
      (["level", "none"] as const).find((value) => value === data.colorBy) ??
      "team",
    color: whole(data.color, 0, 7, 1),
  };
};
