"use client";

import { useState } from "react";

import { CheckList } from "@/components/tool/check-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { cn } from "@/lib/utils";
import { DataInput, useDataSource } from "@/tools/data/_table/data-input";
import { TextOutput } from "@/tools/text/_kit/text-output";

import {
  AI_BOTS,
  checkRobots,
  pathOf,
  readRobots,
  testPath,
  writeRobots,
  type Bot,
  type Plan,
} from "./logic";

type Mode = "build" | "check";

const MODES = [
  { value: "build", label: "Write a file" },
  { value: "check", label: "Check my file" },
] as const satisfies readonly { value: Mode; label: string }[];

const START: Plan = {
  access: "all",
  blocked: "",
  allowed: "",
  bots: [],
  sitemaps: "https://example.com/sitemap.xml",
};

/** Ready answers for common sites. */
const PRESETS: readonly { label: string; plan: Partial<Plan> }[] = [
  {
    label: "Allow everything",
    plan: { access: "all", blocked: "", allowed: "" },
  },
  {
    label: "WordPress",
    plan: {
      access: "all",
      blocked: "/wp-admin/",
      allowed: "/wp-admin/admin-ajax.php",
    },
  },
  {
    label: "Online shop",
    plan: {
      access: "all",
      blocked: "/cart\n/checkout\n/account\n/*?sort=",
      allowed: "",
    },
  },
  { label: "Test site: keep all out", plan: { access: "none" } },
];

const CRAWLERS = [
  "Googlebot",
  "Googlebot-Image",
  "Bingbot",
  ...AI_BOTS.map(({ agent }) => agent),
].map((agent) => ({ value: agent, label: agent }));

const SAMPLE = `User-agent: *
Disallow: /cart
Disallow: /search
Allow: /search/help
Disallow: /*.pdf$

User-agent: GPTBot
Disallow: /

Sitemap: https://example.com/sitemap.xml`;

const BOT_USES: readonly { use: Bot["use"]; title: string; note: string }[] = [
  {
    use: "training",
    title: "Keep out of AI training",
    note: "These collect text for models. Blocking them doesn’t change your place in Google Search.",
  },
  {
    use: "search",
    title: "Keep out of AI search",
    note: "These find pages to show and link in answers. Blocking them can cost you visitors.",
  },
];

/** Box to try addresses against a file, with the rule that decides. */
const Tester = ({ text }: { text: string }) => {
  const [agent, setAgent] = useState("Googlebot");
  const [paths, setPaths] = useState("/\n/cart\n/search/help\n/files/menu.pdf");
  const file = readRobots(text);
  const lines = paths.split(/\r?\n/).filter((line) => line.trim());

  return (
    <section
      aria-label="Try addresses"
      className="space-y-4 rounded-card border border-border p-4"
    >
      <h2 className="font-sans text-base font-semibold tracking-normal">
        Try addresses against this file
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <SelectField
            label="Crawler"
            options={CRAWLERS}
            value={agent}
            onChange={setAgent}
          />
          <TextField
            label="Addresses or paths, one per line"
            rows={5}
            autoCapitalize="none"
            spellCheck={false}
            value={paths}
            onChange={setPaths}
          />
        </div>
        <ul className="space-y-2 text-sm" aria-live="polite">
          {lines.slice(0, 200).map((line, index) => {
            const path = pathOf(line);
            const verdict = path && testPath(file, agent, path);
            return (
              <li
                key={index}
                className="rounded-lg bg-surface-muted/50 px-3 py-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <code className="min-w-0 font-mono text-[13px] break-all">
                    {line.trim()}
                  </code>
                  <span
                    className={cn(
                      "shrink-0 font-medium",
                      !verdict
                        ? "text-muted"
                        : verdict.allowed
                          ? "text-success"
                          : "text-danger",
                    )}
                  >
                    {!verdict
                      ? "Not an address"
                      : verdict.allowed
                        ? "Allowed"
                        : "Blocked"}
                  </span>
                </div>
                {verdict && (
                  <p className="mt-0.5 text-xs text-muted">
                    {verdict.rule
                      ? `Line ${verdict.rule.line}: ${verdict.rule.allow ? "Allow" : "Disallow"}: ${verdict.rule.path}`
                      : "No rule matches, so it is allowed."}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

/** Writes a robots.txt from a few choices, or checks one, and tries addresses against it. */
const RobotsTxtGenerator = () => {
  const source = useDataSource();
  const [mode, setMode] = useState<Mode>("build");
  const [plan, setPlan] = useState<Plan>(START);
  const text = mode === "build" ? writeRobots(plan) : source.text;
  const isOpen = plan.access === "all";

  /** Adds or removes a crawler. */
  const toggle = (agent: string, isBlocked: boolean) =>
    setPlan({
      ...plan,
      bots: AI_BOTS.map((bot) => bot.agent).filter((name) =>
        name === agent ? isBlocked : plan.bots.includes(name),
      ),
    });

  return (
    <div className="space-y-6">
      <SegmentedControl
        label="Task"
        options={MODES}
        value={mode}
        onChange={setMode}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
        {mode === "build" ? (
          <>
            <div className="min-w-0 space-y-5">
              <div className="space-y-2">
                <p className="text-sm font-medium">Start with</p>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((preset) => (
                    <Button
                      key={preset.label}
                      variant="secondary"
                      size="sm"
                      onClick={() => setPlan({ ...plan, ...preset.plan })}
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>
              </div>
              {isOpen ? (
                <>
                  <TextField
                    label="Paths to keep crawlers out of"
                    hint="One per line. /cart also covers /cart/items and /cart-help. A * stands for anything."
                    rows={4}
                    autoCapitalize="none"
                    spellCheck={false}
                    value={plan.blocked}
                    onChange={(blocked) => setPlan({ ...plan, blocked })}
                  />
                  <TextField
                    label="Exceptions to allow"
                    hint="Optional. Paths inside a blocked one that should stay open."
                    rows={2}
                    autoCapitalize="none"
                    spellCheck={false}
                    value={plan.allowed}
                    onChange={(allowed) => setPlan({ ...plan, allowed })}
                  />
                  {BOT_USES.map(({ use, title, note }) => (
                    <fieldset key={use} className="space-y-2">
                      <legend className="text-sm font-medium">{title}</legend>
                      <p className="text-xs text-muted">{note}</p>
                      <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
                        {AI_BOTS.filter((bot) => bot.use === use).map((bot) => (
                          <Checkbox
                            key={bot.agent}
                            label={
                              <span>
                                {bot.agent}{" "}
                                <span className="text-xs text-muted">
                                  {bot.owner}
                                </span>
                              </span>
                            }
                            title={bot.purpose}
                            checked={plan.bots.includes(bot.agent)}
                            onChange={(event) =>
                              toggle(bot.agent, event.target.checked)
                            }
                          />
                        ))}
                      </div>
                    </fieldset>
                  ))}
                </>
              ) : (
                <p className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm">
                  This keeps every crawler that follows the rules out of the
                  whole site. Remove it before the site goes live. Private test
                  sites need a password as well.
                </p>
              )}
              <TextField
                label="Address of your sitemap"
                hint="Full address. One per line if you have several."
                rows={2}
                inputMode="url"
                autoCapitalize="none"
                spellCheck={false}
                value={plan.sitemaps}
                onChange={(sitemaps) => setPlan({ ...plan, sitemaps })}
              />
            </div>
            <TextOutput
              label="robots.txt"
              value={text}
              placeholder=""
              filename="robots.txt"
              mono
              className="min-w-0"
            />
          </>
        ) : (
          <>
            <DataInput
              source={source}
              label="Your robots.txt"
              accept=".txt,text/plain"
              placeholder="Open yoursite.com/robots.txt, copy everything and paste it here…"
              sample={SAMPLE}
              className="min-w-0"
            />
            <div className="min-w-0">
              {text.trim() ? (
                <CheckList checks={checkRobots(text, readRobots(text))} />
              ) : (
                <p className="text-sm text-muted">
                  Findings appear here. Without a robots.txt, crawlers may visit
                  every page.
                </p>
              )}
            </div>
          </>
        )}
      </div>
      {text.trim() && <Tester text={text} />}
    </div>
  );
};

export default RobotsTxtGenerator;
