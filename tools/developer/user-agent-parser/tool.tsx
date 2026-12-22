"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { useHydrated } from "@/lib/use-hydrated";
import { formatCount } from "@/tools/data/_table/format";

import { NoteList } from "../_kit/note-list";
import { useAsyncValue } from "../_kit/use-async-value";
import { ValueList } from "../_kit/value-list";
import { nameAndVersion, parseAgent, readAgents } from "./logic";

const EXAMPLES = [
  [
    "iPhone",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1",
  ],
  [
    "Instagram app",
    "Mozilla/5.0 (Linux; Android 14; SM-S921B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.7499.34 Mobile Safari/537.36 Instagram 400.0.0.1 Android",
  ],
  [
    "Googlebot",
    "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  ],
  [
    "GPTBot",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)",
  ],
] as const;
const MAX_ROWS = 200;

type HintSource = {
  getHighEntropyValues: (
    names: string[],
  ) => Promise<{ platform?: string; platformVersion?: string; model?: string }>;
};

/** Asks the browser for the real system version, which Chrome and Edge keep out of the text. */
const readHints = async (): Promise<string> => {
  const source = (navigator as Navigator & { userAgentData?: HintSource })
    .userAgentData;
  if (!source) return "";
  const { platform, platformVersion, model } =
    await source.getHighEntropyValues(["platformVersion", "model"]);
  const major = Number(platformVersion?.split(".")[0]);
  const version =
    platform === "Windows"
      ? major >= 13
        ? "11"
        : major > 0
          ? "10"
          : "8.1 or older"
      : platformVersion;
  return [platform, version, model && `(${model})`].filter(Boolean).join(" ");
};

/** Result for a single user agent. */
const AgentDetails = ({ agent, own }: { agent: string; own: boolean }) => {
  const parsed = useMemo(() => parseAgent(agent), [agent]);
  const task = useMemo(() => (own ? () => readHints() : null), [own]);
  const hints = useAsyncValue(task);
  const { bot, browser, engine, system, device, notes } = parsed;
  return (
    <div className="space-y-4">
      <p
        role="status"
        className="flex flex-wrap items-center gap-3 font-display text-xl font-semibold"
      >
        {bot
          ? bot.name
          : browser
            ? [browser.name, system?.name].filter(Boolean).join(" on ")
            : "Not a known browser"}
        {bot && <Badge tone="warning">{bot.kind}</Badge>}
      </p>
      <ValueList
        items={[
          { label: "Browser", value: nameAndVersion(browser) },
          { label: "Engine", value: nameAndVersion(engine) },
          { label: "System", value: nameAndVersion(system) },
          { label: "Your real system", value: hints ?? "" },
          {
            label: "Device",
            value: [device.type, device.model].filter(Boolean).join(", "),
          },
        ].filter(({ value }) => value)}
      />
      <NoteList notes={notes} />
    </div>
  );
};

/** Table for a list of user agents or lines of a server log. */
const AgentTable = ({
  rows,
}: {
  rows: readonly { agent: string; count: number }[];
}) => {
  const bots = rows
    .filter(({ agent }) => parseAgent(agent).bot)
    .reduce((sum, { count }) => sum + count, 0);
  const total = rows.reduce((sum, { count }) => sum + count, 0);
  return (
    <div className="space-y-3">
      <p role="status" className="text-sm font-medium">
        {formatCount(total)} lines, {formatCount(rows.length)} different.{" "}
        {formatCount(bots)} from bots and programs (
        {Math.round((bots / total) * 100)}%).
      </p>
      <div className="max-h-128 overflow-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-surface-muted text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Count</th>
              <th className="px-3 py-2 font-medium">Browser or bot</th>
              <th className="px-3 py-2 font-medium">System</th>
              <th className="px-3 py-2 font-medium">Device</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.slice(0, MAX_ROWS).map(({ agent, count }) => {
              const { bot, browser, system, device } = parseAgent(agent);
              return (
                <tr key={agent} title={agent}>
                  <td className="px-3 py-2 tabular-nums">
                    {formatCount(count)}
                  </td>
                  <td className="px-3 py-2">
                    {bot ? (
                      <>
                        {bot.name} <Badge tone="warning">{bot.kind}</Badge>
                      </>
                    ) : (
                      nameAndVersion(browser) || (
                        <span className="break-all text-muted">
                          {agent.slice(0, 80)}
                        </span>
                      )
                    )}
                  </td>
                  <td className="px-3 py-2">{nameAndVersion(system)}</td>
                  <td className="px-3 py-2">
                    {device.type !== "Unknown" && device.type}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {rows.length > MAX_ROWS && (
        <p className="text-xs text-muted">
          Showing the {MAX_ROWS} most frequent.
        </p>
      )}
    </div>
  );
};

/** User-agent parser that starts with the visitor's own browser and also reads lists and logs. */
const UserAgentParser = () => {
  const hydrated = useHydrated();
  const own = hydrated ? navigator.userAgent : "";
  const [typed, setTyped] = useState<string | null>(null);
  const text = typed ?? own;
  const rows = useMemo(() => readAgents(text), [text]);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <TextField
          label="User agent"
          value={text}
          onChange={setTyped}
          rows={4}
          placeholder="Mozilla/5.0 …"
          hint={
            typed === null
              ? "This is what your own browser sends."
              : "Paste one, or many lines from a list or server log."
          }
          spellCheck={false}
          autoCapitalize="off"
          className="[&_textarea]:font-mono [&_textarea]:text-[13px]"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={typed === null}
            onClick={() => setTyped(null)}
          >
            My browser
          </Button>
          {EXAMPLES.map(([label, value]) => (
            <Button
              key={label}
              variant="secondary"
              size="sm"
              onClick={() => setTyped(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      {rows.length === 1 && (
        <AgentDetails agent={rows[0].agent} own={typed === null} />
      )}
      {rows.length > 1 && <AgentTable rows={rows} />}
    </div>
  );
};

export default UserAgentParser;
