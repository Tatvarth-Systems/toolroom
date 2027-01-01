import { describe, expect, it } from "vitest";

import { parseCron } from "../cron-expression-parser/parse";
import { matchesDate } from "../cron-expression-parser/schedule";
import { convertCrontab, toCalendar, type UnitOptions } from "./logic";

const OPTIONS: UnitOptions = {
  name: "backup",
  scope: "system",
  hasUser: false,
  persistent: true,
};

/** Converts a crontab that must be valid. */
const convert = (text: string, options: Partial<UnitOptions> = {}) => {
  const result = convertCrontab(text, { ...OPTIONS, ...options });
  if (!result.ok) throw new Error(result.error);
  return result.value;
};
/** Reads a schedule that must be valid. */
const cron = (text: string) => {
  const result = parseCron(text);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};
/** ExecStart of the first job. */
const exec = (command: string) =>
  /ExecStart=(.*)/.exec(
    convert(`* * * * * ${command}`).jobs[0].files[0].text,
  )?.[1];

/** Reads one part of an OnCalendar value as systemd.time(7) describes it. */
const readPart = (text: string, max: number, names?: string[]): Set<number> => {
  const values = new Set<number>();
  /** Reads a number or a name. */
  const number = (item: string) =>
    names ? names.indexOf(item) + 1 : Number(item);
  for (const item of text.split(",")) {
    const [range, step] = item.split("/");
    const [from, to = step ? max : from] =
      range === "*"
        ? [names ? names[0] : 0, names ? names[6] : max]
        : range.split("..");
    for (
      let value = number(String(from));
      value <= number(String(to));
      value += Number(step ?? 1)
    )
      values.add(value);
  }
  return values;
};
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** Returns whether an OnCalendar value includes a moment. */
const includes = (calendar: string, date: Date): boolean => {
  const [, days = "*", month, day, hour, minute] =
    /^(?:(\S+) )?\*-(\S+)-(\S+) ([^:]+):([^:]+):00$/.exec(calendar)!;
  return (
    readPart(days, 7, DAYS).has(date.getUTCDay() || 7) &&
    readPart(month, 12).has(date.getUTCMonth() + 1) &&
    readPart(day, 31).has(date.getUTCDate()) &&
    readPart(hour, 23).has(date.getUTCHours()) &&
    readPart(minute, 59).has(date.getUTCMinutes())
  );
};

describe("toCalendar", () => {
  it("writes the usual schedules", () => {
    expect(toCalendar(cron("*/15 * * * *"))).toEqual(["*-*-* *:00/15:00"]);
    expect(toCalendar(cron("0 9 * * 1-5"))).toEqual([
      "Mon..Fri *-*-* 09:00:00",
    ]);
    expect(toCalendar(cron("30 2 1 */3 *"))).toEqual(["*-01/3-01 02:30:00"]);
    expect(toCalendar(cron("@weekly"), "Asia/Kolkata")).toEqual([
      "Sun *-*-* 00:00:00 Asia/Kolkata",
    ]);
    expect(toCalendar(cron("0 0 13 * 5"))).toEqual([
      "*-*-13 00:00:00",
      "Fri *-*-* 00:00:00",
    ]);
    expect(toCalendar(cron("0 0 1-31 * 1"))).toEqual(["*-*-* 00:00:00"]);
    expect(toCalendar(cron("0 0 1 * 0-6"))).toEqual(["*-*-* 00:00:00"]);
  });

  it("runs at the same times as cron", () => {
    const fields = [
      ["*", "0", "*/7", "5-20", "10-40/10", "1,2,3,30", "50/3"],
      ["*", "3", "*/5", "22,23,0", "9-17"],
      ["*", "1", "*/2", "10-15", "31"],
      ["*", "2", "*/5", "jan-mar"],
      ["*", "0", "1-5", "6,7", "*/2", "sun,wed"],
    ];
    let seed = 5;
    /** Repeatable random number. */
    const random = (max: number) => (seed = (seed * 48271) % 2147483647) % max;
    for (let round = 0; round < 300; round++) {
      const text = fields.map((items) => items[random(items.length)]).join(" ");
      const parsed = cron(text);
      const calendars = toCalendar(parsed);
      for (let n = 0; n < 60; n++) {
        const date = new Date(
          Date.UTC(2026, random(12), 1 + random(31), random(24), random(60)),
        );
        const expected =
          matchesDate(parsed, date) &&
          parsed.hour.values.includes(date.getUTCHours()) &&
          parsed.minute.values.includes(date.getUTCMinutes());
        expect(
          calendars.some((item) => includes(item, date)),
          `${text} ${date.toISOString()}`,
        ).toBe(expected);
      }
    }
  });
});

describe("convertCrontab", () => {
  it("writes both files", () => {
    const { jobs, install } = convert(
      "0 3 * * * /usr/local/bin/backup.sh --all",
    );
    expect(jobs[0].files[0].text).toBe(
      "[Unit]\nDescription=backup\n\n[Service]\nType=oneshot\nWorkingDirectory=/root\nExecStart=/usr/local/bin/backup.sh --all\n",
    );
    expect(jobs[0].files[1].text).toBe(
      "[Unit]\nDescription=Schedule for backup\n\n[Timer]\nOnCalendar=*-*-* 03:00:00\nAccuracySec=1s\nPersistent=true\n\n[Install]\nWantedBy=timers.target\n",
    );
    expect(install).toContain("enable --now backup.timer");
  });

  it("quotes commands that need a shell", () => {
    expect(exec('cd /srv && ./run "$HOME" > /dev/null')).toBe(
      '/bin/sh -c "cd /srv && ./run \\"$$HOME\\" > /dev/null"',
    );
    expect(exec("date +\\%F")).toBe('/bin/sh -c "date +%%F"');
    expect(exec("backup.sh")).toBe('/bin/sh -c "backup.sh"');
  });

  it("reads variables, users and several jobs", () => {
    const { jobs, notes } = convert(
      "# jobs\nPATH=/usr/bin:/bin\nMAILTO=me@x.example\nCRON_TZ=UTC\n5 4 * * * www-data php /a.php\n@reboot root /b",
      { hasUser: true },
    );
    expect(jobs.map(({ name }) => name)).toEqual(["backup-1", "backup-2"]);
    expect(jobs[0].files[0].text).toContain(
      'User=www-data\nWorkingDirectory=~\nEnvironment="PATH=/usr/bin:/bin"',
    );
    expect(jobs[0].files[1].text).toContain("04:05:00 UTC");
    expect(jobs[1].files[0].text).not.toContain("User=");
    expect(jobs[1].files[1].text).toContain("OnBootSec=1min");
    expect(notes).toHaveLength(2);
  });

  it("explains mistakes", () => {
    /** Error for a crontab. */
    const error = (text: string) => {
      const result = convertCrontab(text, OPTIONS);
      return result.ok ? "" : result.error;
    };
    expect(error("")).toContain("no job");
    expect(error("0 3 * * *")).toContain("no command");
    expect(error("\n61 3 * * * x")).toContain("Line 2");
    expect(error("0 3 L * * x")).toContain("L, W or #");
  });
});
