"use client";

import { useRef, useState, type ReactNode } from "react";
import { Download, Eraser, Eye, EyeOff, FlaskConical } from "lucide-react";

import { Button } from "@/components/ui/button";
import { downloadText } from "@/lib/download";
import { writeCsv } from "@/tools/data/_table/csv";
import { readFileText } from "@/tools/data/_table/decode";
import { FileDrop } from "@/tools/data/_table/file-drop";
import { formatNumber, plural } from "@/tools/text/_kit/format";
import { StatGrid } from "@/tools/text/_kit/stat-grid";

import { STRENGTH_NAMES, type StrengthLevel } from "../_kit/guess-time";
import { useEarlyStrength } from "../_kit/use-early-strength";
import {
  findReused,
  findSimilar,
  findWeak,
  readLogins,
  SAMPLE,
  writeTodo,
  type Findings,
  type Login,
} from "./logic";

/** Rows shown in one list before the rest is only counted. */
const SHOWN = 100;
/** Milliseconds of checking between pauses that let the page repaint. */
const SLICE = 30;

type Report = Findings & {
  total: number;
  skipped: number;
  levels: ReadonlyMap<string, StrengthLevel>;
};

/** Loads the checker in the browser only; it is large and the server never needs it. */
const loadStrength = () =>
  import.meta.env.SSR
    ? Promise.reject(new Error("Browser only"))
    : import("../_kit/strength");

/** Grades every different password, pausing often so the page stays usable. */
const gradeAll = async (
  logins: readonly Login[],
): Promise<Map<string, StrengthLevel>> => {
  const { checkStrength } = await loadStrength();
  const levels = new Map<string, StrengthLevel>();
  let paused = performance.now();
  for (const { password } of logins) {
    if (levels.has(password)) continue;
    levels.set(password, checkStrength(password).level);
    if (performance.now() - paused > SLICE) {
      await new Promise((resolve) => setTimeout(resolve));
      paused = performance.now();
    }
  }
  return levels;
};

/** One kind of finding with its explanation; says so when there is nothing to fix. */
const Section = ({
  title,
  advice,
  empty,
  count,
  children,
}: {
  title: string;
  advice: string;
  empty: string;
  count: number;
  children: ReactNode;
}) => (
  <section className="space-y-3">
    <div>
      <h2 className="font-sans text-base font-semibold tracking-normal">
        {title}
      </h2>
      <p className="mt-0.5 text-sm text-muted">{count ? advice : empty}</p>
    </div>
    {count > 0 && children}
  </section>
);

/** Website, username and password of one login; the password stays hidden unless asked for. */
const LoginRow = ({
  login,
  shown,
  note,
}: {
  login: Login;
  shown: boolean;
  note?: string;
}) => (
  <li className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5 px-3 py-2 text-sm">
    <span className="font-medium break-all">{login.site}</span>
    <span className="break-all text-muted">{login.username}</span>
    <span className="ml-auto flex items-baseline gap-3">
      {note && <span className="text-danger">{note}</span>}
      <code className="font-mono text-[13px] break-all">
        {shown ? login.password : "••••••••"}
      </code>
    </span>
  </li>
);

/** Lists logins, or groups of logins that share a password, up to a limit. */
const LoginList = ({
  logins,
  shown,
  noteFor,
}: {
  logins: readonly Login[];
  shown: boolean;
  noteFor?: (login: Login) => string;
}) => (
  <div>
    <ul className="divide-y divide-border rounded-lg border border-border">
      {logins.slice(0, SHOWN).map((login, index) => (
        <LoginRow
          key={index}
          login={login}
          shown={shown}
          note={noteFor?.(login)}
        />
      ))}
    </ul>
    {logins.length > SHOWN && (
      <p className="mt-1 text-sm text-muted">
        and {formatNumber(logins.length - SHOWN)} more, all in the to-do list.
      </p>
    )}
  </div>
);

/** Lists the first groups of logins, each in its own box. */
const GroupList = ({
  groups,
  shown,
}: {
  groups: readonly Login[][];
  shown: boolean;
}) => (
  <div className="space-y-3">
    {groups.slice(0, SHOWN).map((group, index) => (
      <LoginList key={index} logins={group} shown={shown} />
    ))}
    {groups.length > SHOWN && (
      <p className="text-sm text-muted">
        and {formatNumber(groups.length - SHOWN)} more groups, all in the to-do
        list.
      </p>
    )}
  </div>
);

/** Checks a password export for reused, similar and weak passwords without sending it anywhere. */
const PasswordCheckup = () => {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState(false);
  const [sample, setSample] = useState(false);
  const job = useRef(0);

  useEarlyStrength();

  /** Forgets everything that was read. */
  const clear = () => {
    job.current += 1;
    setReport(null);
    setError("");
    setBusy(false);
    setShown(false);
    setSample(false);
  };

  /** Reads an export and works out what to fix. */
  const check = async (readText: () => Promise<string>, isSample: boolean) => {
    clear();
    const current = job.current;
    setBusy(true);
    try {
      const file = readLogins(await readText());
      if (current !== job.current) return;
      if (!file.ok) {
        setError(file.error);
        return;
      }
      const { logins, skipped } = file.value;
      const levels = await gradeAll(logins);
      // The visitor may have cleared the page or opened another file meanwhile.
      if (current !== job.current) return;
      setSample(isSample);
      setReport({
        total: logins.length,
        skipped,
        levels,
        reused: findReused(logins),
        similar: findSimilar(logins),
        weak: findWeak(logins, levels),
        insecure: logins.filter(({ insecure }) => insecure),
      });
    } catch {
      if (current === job.current)
        setError("This file couldn't be read. Export it again and retry.");
    } finally {
      if (current === job.current) setBusy(false);
    }
  };

  if (!report)
    return (
      <div className="space-y-4">
        <FileDrop
          accept=".csv,text/csv"
          onFiles={([file]) =>
            void check(async () => (await readFileText(file)).text, false)
          }
          title="Drop your exported passwords (CSV) here"
          hint="From Chrome, Edge, Safari, Firefox, Bitwarden and others. The file is read on this device and never uploaded."
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void check(async () => SAMPLE, true)}
          >
            <FlaskConical aria-hidden="true" />
            Try with made-up logins
          </Button>
          <p role="status" className="text-sm">
            {busy && "Checking…"}
            {error && <span className="text-danger">{error}</span>}
          </p>
        </div>
      </div>
    );

  const { reused, similar, weak, insecure, levels, total, skipped } = report;
  const todo = writeTodo(report);

  return (
    <div className="space-y-7">
      {!sample && (
        <p className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
          <strong className="font-semibold">
            Delete the exported file when you are done,
          </strong>{" "}
          and empty the bin too. Anybody who opens it can read every password in
          it.
        </p>
      )}
      <StatGrid
        className="sm:grid-cols-4"
        tiles={[
          { label: "Logins checked", value: formatNumber(total) },
          {
            label: "Share a password",
            value: formatNumber(reused.flat().length),
          },
          {
            label: "Similar passwords",
            value: formatNumber(similar.flat().length),
          },
          { label: "Weak passwords", value: formatNumber(weak.length) },
        ]}
      />
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={todo.length < 2}
          onClick={() =>
            downloadText(
              writeCsv(todo, { bom: true, guardFormulas: true }),
              "passwords-to-change.csv",
              "text/csv",
            )
          }
        >
          <Download aria-hidden="true" />
          To-do list, without passwords
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={shown}
          onClick={() => setShown(!shown)}
        >
          {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          {shown ? "Hide passwords" : "Show passwords"}
        </Button>
        <Button variant="ghost" size="sm" onClick={clear}>
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
      {skipped > 0 && (
        <p className="text-sm text-muted">
          {plural(skipped, "entry", "entries")} without a password, such as
          notes and passkeys, {skipped === 1 ? "was" : "were"} left out.
        </p>
      )}

      <Section
        title="Same password on several websites"
        advice="Change these first. If one of the websites leaks it, the others can be opened with it."
        empty="None. Every website has its own password."
        count={reused.length}
      >
        <GroupList groups={reused} shown={shown} />
      </Section>
      <Section
        title="Variations of one password"
        advice="These are built on the same word. Somebody who learns one will try the others."
        empty="None found."
        count={similar.length}
      >
        <GroupList groups={similar} shown={shown} />
      </Section>
      <Section
        title="Weak passwords"
        advice="These would be guessed quickly after a leak. The weakest come first."
        empty="None found."
        count={weak.length}
      >
        <LoginList
          logins={weak}
          shown={shown}
          noteFor={({ password }) => STRENGTH_NAMES[levels.get(password) ?? 0]}
        />
      </Section>
      {insecure.length > 0 && (
        <Section
          title="Saved with an http:// address"
          advice="These were saved on a page without encryption. Open the website with https:// and update the entry."
          empty=""
          count={insecure.length}
        >
          <LoginList logins={insecure} shown={shown} />
        </Section>
      )}
    </div>
  );
};

export default PasswordCheckup;
