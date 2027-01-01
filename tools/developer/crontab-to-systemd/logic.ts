import { failure, success, type Result } from "../_kit/result";
import { describeCron } from "../cron-expression-parser/describe";
import {
  parseCron,
  type Cron,
  type CronField,
} from "../cron-expression-parser/parse";

export type UnitOptions = {
  name: string;
  /** Units for the whole computer, or for one signed-in person. */
  scope: "system" | "user";
  /** The lines have a user name after the schedule, as in /etc/crontab. */
  hasUser: boolean;
  /** Catch up on a run that was missed while the computer was off. */
  persistent: boolean;
};
export type UnitFile = { name: string; text: string };
export type Job = {
  name: string;
  schedule: string;
  command: string;
  files: [UnitFile, UnitFile];
};
export type Converted = { jobs: Job[]; install: string; notes: string[] };

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Writes neighbouring numbers as ranges, such as 1..5,8. */
const writeRanges = (
  values: readonly number[],
  write: (value: number) => string,
): string => {
  const runs: [number, number][] = [];
  for (const value of values) {
    const last = runs.at(-1);
    if (last && value === last[1] + 1) last[1] = value;
    else runs.push([value, value]);
  }
  return runs
    .flatMap(([from, to]) =>
      to - from > 1
        ? [`${write(from)}..${write(to)}`]
        : from === to
          ? [write(from)]
          : [write(from), write(to)],
    )
    .join(",");
};

/** Writes one part of a date or time the way systemd does. */
const writePart = ({ values, all }: CronField, max: number): string => {
  /** Writes a number with two digits. */
  const two = (value: number) => String(value).padStart(2, "0");
  if (all) return "*";
  const step = values[1] - values[0];
  const even =
    values.length > 2 &&
    step > 1 &&
    values.every((value, index) => value === values[0] + index * step);
  return even && values.at(-1)! + step > max
    ? `${two(values[0])}/${step}`
    : writeRanges(values, two);
};

/** Turns a cron schedule into one or two OnCalendar values. */
export const toCalendar = (cron: Cron, zone = ""): string[] => {
  const time = `${writePart(cron.hour, 23)}:${writePart(cron.minute, 59)}:00${zone && ` ${zone}`}`;
  const month = writePart(cron.month, 12);
  // Without a star, one matching day field is enough, so a full one beside it means every day.
  const daily =
    !cron.day.star && !cron.weekday.star && (cron.day.all || cron.weekday.all);
  const day = daily ? "*" : writePart(cron.day, 31);
  // The week starts on Monday here, so that Monday to Friday and Saturday to Sunday stay together.
  const week = cron.weekday.values
    .map((value) => value || 7)
    .sort((a, b) => a - b);
  const weekday =
    daily || cron.weekday.all
      ? ""
      : `${writeRanges(week, (value) => DAYS[value % 7])} `;
  // Cron runs when either day field matches, but systemd wants both. Two lines give the same result.
  return weekday && day !== "*" && !cron.day.star && !cron.weekday.star
    ? [`*-${month}-${day} ${time}`, `${weekday}*-${month}-* ${time}`]
    : [`${weekday}*-${month}-${day} ${time}`];
};

/** Quotes a command for ExecStart, where %, $, \ and " have a meaning of their own. */
const quoteExec = (text: string): string =>
  `"${text.replace(/[\\"]/g, "\\$&").replaceAll("%", "%%").replaceAll("$", "$$$$").replaceAll("\t", "\\t")}"`;

/** Turns a command from a crontab into ExecStart; a shell is used where the command needs one. */
const writeExec = (command: string): string =>
  /^\/[\w./-]+(?: [\w./:=,@+-]+)*$/.test(command)
    ? command
    : `/bin/sh -c ${quoteExec(command)}`;

/** Makes a safe unit name. */
export const cleanName = (name: string): string =>
  name
    .trim()
    .replace(/\.(?:service|timer)$/, "")
    .replace(/[^\w.@-]+/g, "-")
    .replace(/^[-.]+|-+$/g, "") || "my-job";

/** Cuts a crontab command at the first % that isn't escaped; what follows would be its input. */
const splitCommand = (text: string): { command: string; input: boolean } => {
  const at = text.search(/(?<!\\)%/);
  return {
    command: (at < 0 ? text : text.slice(0, at)).replaceAll("\\%", "%").trim(),
    input: at >= 0,
  };
};

/** Converts the lines of a crontab into pairs of service and timer files. */
export const convertCrontab = (
  text: string,
  { name, scope, hasUser, persistent }: UnitOptions,
): Result<Converted> => {
  const base = cleanName(name);
  const environment: [string, string][] = [];
  const notes = new Set<string>();
  const found: Omit<Job, "name" | "files">[] = [];
  const parts: {
    calendar: string[];
    command: string;
    user: string;
    environment: [string, string][];
  }[] = [];
  let zone = "";

  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const setting = /^([A-Za-z_]\w*)\s*=\s*(.*)$/.exec(line);
    if (setting) {
      const value = setting[2].replace(/^(["'])(.*)\1$/, "$2");
      if (setting[1] === "CRON_TZ") zone = value;
      else if (setting[1] === "MAILTO") {
        if (value)
          notes.add(
            "Cron sends the output by email, and systemd doesn't. Read it with journalctl instead.",
          );
      } else if (setting[1] === "SHELL") {
        if (value !== "/bin/sh")
          notes.add(
            `The crontab uses ${value}. Replace /bin/sh with it in ExecStart if a command depends on it.`,
          );
      } else environment.push([setting[1], value]);
      continue;
    }
    const split = /^(@\w+|(?:\S+\s+){4}\S+)(?:\s+(.*))?$/.exec(line);
    if (!split)
      return failure(`Line ${index + 1} needs five time fields and a command.`);
    let rest = split[2] ?? "";
    let user = "";
    if (hasUser) [, user, rest] = /^(\S+)\s*(.*)$/.exec(rest) ?? ["", "", ""];
    const { command, input } = splitCommand(rest);
    if (!command)
      return failure(
        `Line ${index + 1} has no command${hasUser ? " after the user name" : ""}.`,
      );
    if (input)
      notes.add(
        "A % in a crontab starts a new line of input for the command. That part was left out, so put it into a script.",
      );
    let calendar: string[] = [];
    let schedule = "When the computer starts";
    if (!/^@reboot$/i.test(split[1])) {
      const cron = parseCron(split[1]);
      if (!cron.ok) return failure(`Line ${index + 1}: ${cron.error}`);
      if (cron.value.day.special.length || cron.value.weekday.special.length)
        return failure(
          `Line ${index + 1} uses L, W or #, which Linux cron doesn't know. Write the days as numbers.`,
        );
      calendar = toCalendar(cron.value, zone);
      schedule = describeCron(cron.value);
    }
    found.push({ schedule, command });
    parts.push({ calendar, command, user, environment: [...environment] });
  }
  if (!found.length)
    return failure(
      "There is no job in this text. A line looks like this: 0 3 * * * /usr/local/bin/backup.sh",
    );

  const jobs = found.map((job, index): Job => {
    const { calendar, command, user, environment: settings } = parts[index];
    const unit = found.length > 1 ? `${base}-${index + 1}` : base;
    const service = [
      "[Unit]",
      `Description=${unit}`,
      "",
      "[Service]",
      "Type=oneshot",
      ...(scope === "system" && user && user !== "root"
        ? [`User=${user}`]
        : []),
      // Cron starts in the home folder, but system services start in /.
      ...(scope === "system"
        ? [`WorkingDirectory=${user && user !== "root" ? "~" : "/root"}`]
        : []),
      ...settings.map(
        ([key, value]) =>
          `Environment="${key}=${value.replace(/[\\"]/g, "\\$&").replaceAll("%", "%%")}"`,
      ),
      `ExecStart=${writeExec(command)}`,
    ];
    const timer = [
      "[Unit]",
      `Description=Schedule for ${unit}`,
      "",
      "[Timer]",
      ...(calendar.length
        ? calendar.map((value) => `OnCalendar=${value}`)
        : [scope === "system" ? "OnBootSec=1min" : "OnStartupSec=1min"]),
      ...(calendar.length ? ["AccuracySec=1s"] : []),
      ...(calendar.length && persistent ? ["Persistent=true"] : []),
      "",
      "[Install]",
      "WantedBy=timers.target",
    ];
    return {
      ...job,
      name: unit,
      files: [
        { name: `${unit}.service`, text: `${service.join("\n")}\n` },
        { name: `${unit}.timer`, text: `${timer.join("\n")}\n` },
      ],
    };
  });
  if (parts.some(({ calendar }) => !calendar.length))
    notes.add(
      "@reboot becomes a timer that runs one minute after the start. Enabling it on a computer that is already on runs the job once right away.",
    );
  if (scope === "user" && hasUser)
    notes.add(
      "Units for one person always run as that person, so the user names were left out.",
    );
  if (scope === "system" && !hasUser)
    notes.add(
      "The job runs as root. Add a line such as User=asha under [Service] if it ran in somebody's own crontab.",
    );
  const all = jobs.map((job) => `${job.name}.timer`).join(" ");
  const files = jobs
    .flatMap((job) => job.files.map((file) => file.name))
    .join(" ");
  const install =
    scope === "system"
      ? `sudo cp ${files} /etc/systemd/system/\nsudo systemctl daemon-reload\nsudo systemctl enable --now ${all}\nsystemctl list-timers`
      : `mkdir -p ~/.config/systemd/user\ncp ${files} ~/.config/systemd/user/\nsystemctl --user daemon-reload\nsystemctl --user enable --now ${all}\nloginctl enable-linger   # keep running after you sign out\nsystemctl --user list-timers`;
  return success({ jobs, install, notes: [...notes] });
};
