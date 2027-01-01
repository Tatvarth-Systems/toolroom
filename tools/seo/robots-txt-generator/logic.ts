import type { Check } from "@/components/tool/check-list";
import { utf8Bytes } from "@/tools/text/_kit/segment";

export type Rule = {
  allow: boolean;
  path: string;
  /** Line of the file, counted from 1. */
  line: number;
};

export type Group = { agents: string[]; rules: Rule[] };

export type RobotsFile = {
  groups: Group[];
  sitemaps: string[];
  issues: { line: number; message: string }[];
};

/** Google ignores everything after the first 500 KiB. */
const MOST_BYTES = 500 * 1024;

/** Cuts a crawler's name down to what is compared: "Googlebot/2.1" and "googlebot*" are both "googlebot". */
const agentName = (text: string): string =>
  text === "*" ? "*" : (/^[a-z_-]+/i.exec(text)?.[0] ?? text).toLowerCase();

/** Reads a robots.txt the way Google documents it, noting lines that have no effect. */
export const readRobots = (text: string): RobotsFile => {
  const groups: Group[] = [];
  const sitemaps: string[] = [];
  const issues: RobotsFile["issues"] = [];
  let group: Group | undefined;
  /** Notes something about a line. */
  const note = (line: number, message: string) =>
    issues.push({ line, message });

  text
    .replace(/^\uFEFF/, "")
    .split(/\r\n|\r|\n/)
    .forEach((raw, index) => {
      const line = index + 1;
      const content = raw.replace(/#.*$/, "").trim();
      if (!content) return;
      const colon = content.indexOf(":");
      if (colon < 0) {
        note(line, "There is no colon, so this line is ignored.");
        return;
      }
      const field = content.slice(0, colon).trim().toLowerCase();
      const value = content.slice(colon + 1).trim();
      if (field === "user-agent") {
        if (!value) {
          note(line, "The name of the crawler is missing.");
          return;
        }
        // Several names in a row share the rules below them.
        if (!group || group.rules.length) {
          group = { agents: [], rules: [] };
          groups.push(group);
        }
        group.agents.push(agentName(value));
      } else if (field === "allow" || field === "disallow") {
        if (!group) {
          note(
            line,
            "This rule comes before any User-agent, so it is ignored.",
          );
          return;
        }
        if (value && !/^[/*]/.test(value))
          note(line, `A path has to start with /. Write /${value} instead.`);
        // An empty rule changes nothing, but it still ends the list of names.
        group.rules.push({ allow: field === "allow", path: value, line });
      } else if (field === "sitemap") {
        if (!/^https?:\/\/[^\s/]+/i.test(value))
          note(line, "A sitemap needs its full address, with https://.");
        else sitemaps.push(value);
      } else if (field === "noindex")
        note(
          line,
          "Google doesn't support noindex here. Use a robots meta tag on the page.",
        );
      else if (field === "crawl-delay")
        note(
          line,
          "Google ignores Crawl-delay. Some other crawlers follow it.",
        );
      else note(line, `Google doesn't know the field "${field}".`);
    });
  return { groups, sitemaps, issues };
};

/** Brings a path or rule into one form: other scripts as percent codes, and percent codes in capitals. */
const canonical = (path: string): string =>
  path
    .replace(/[^\0-\x7f]+/gu, (part) => encodeURIComponent(part.toWellFormed()))
    .replace(/%[0-9a-f]{2}/gi, (code) => {
      const char = String.fromCharCode(Number.parseInt(code.slice(1), 16));
      // Letters, digits and - . _ ~ mean the same with and without a code.
      return /[\w.~-]/.test(char) ? char : code.toUpperCase();
    });

/** Says whether a rule's path matches the start of an address. `*` stands for anything and a final `$` for the end. */
export const matchesPath = (rule: string, path: string): boolean => {
  const target = canonical(path);
  const pattern = canonical(rule);
  const anchored = pattern.endsWith("$");
  const [first, ...rest] = (anchored ? pattern.slice(0, -1) : pattern).split(
    "*",
  );
  if (!target.startsWith(first)) return false;
  if (!rest.length) return !anchored || target.length === first.length;
  let at = first.length;
  // Taking the earliest place for each piece leaves the most room for the next.
  for (const piece of anchored ? rest.slice(0, -1) : rest) {
    const found = target.indexOf(piece, at);
    if (found < 0) return false;
    at = found + piece.length;
  }
  if (!anchored) return true;
  const last = rest.at(-1) ?? "";
  return target.length - last.length >= at && target.endsWith(last);
};

export type Verdict = {
  allowed: boolean;
  /** The rule that decided, if any matched. */
  rule?: Rule;
  /** Name of the group that applies, or blank when none does. */
  agent: string;
};

/** Names a crawler goes by, the most specific first. Google's picture, news and video crawlers fall back to Googlebot. */
const namesOf = (agent: string): string[] => {
  const name = agentName(agent);
  return /^googlebot-(?:image|news|video)$/.test(name)
    ? [name, "googlebot"]
    : [name];
};

/** Decides whether a crawler may fetch a path that starts with a slash and may include a query. */
export const testPath = (
  file: RobotsFile,
  agent: string,
  path: string,
): Verdict => {
  const chosen =
    [...namesOf(agent), "*"].find((name) =>
      file.groups.some((group) => group.agents.includes(name)),
    ) ?? "";
  // The file itself can always be fetched.
  if (path === "/robots.txt") return { allowed: true, agent: chosen };
  const rules = file.groups
    .filter((group) => group.agents.includes(chosen))
    .flatMap((group) => group.rules)
    .filter(({ path: rule }) => rule && matchesPath(rule, path));
  const rule = rules.reduce<Rule | undefined>((best, next) => {
    // Compared as they are sent: one letter of Hindi is nine characters then.
    const longer = best
      ? canonical(next.path).length - canonical(best.path).length
      : 1;
    if (!best || longer > 0) return next;
    // Of two equally long rules, the one that allows wins.
    return longer === 0 && next.allow && !best.allow ? next : best;
  }, undefined);
  return { allowed: rule?.allow ?? true, rule, agent: chosen };
};

/** Turns an address or a path into the part that rules are compared with. */
export const pathOf = (text: string): string | undefined => {
  const value = text.trim();
  if (!value || /\s/.test(value)) return undefined;
  if (value.startsWith("/")) return value.replace(/#.*$/, "");
  try {
    const url = new URL(/^https?:/i.test(value) ? value : `https://${value}`);
    return url.hostname.includes(".") || url.hostname === "localhost"
      ? url.pathname + url.search
      : undefined;
  } catch {
    return undefined;
  }
};

/** Points out what a file does that its owner may not intend. */
export const checkRobots = (text: string, file: RobotsFile): Check[] => {
  const checks: Check[] = [];
  if (utf8Bytes(text) > MOST_BYTES)
    checks.push({
      level: "missing",
      text: "The file is larger than 500 KiB. Google ignores the rest.",
    });
  if (!testPath(file, "googlebot", "/").allowed)
    checks.push({
      level: "missing",
      text: "Googlebot may not fetch your home page. Is that what you want?",
    });
  const blocksCode = ["/assets/site.css", "/assets/site.js"].some(
    (path) => !testPath(file, "googlebot", path).allowed,
  );
  if (blocksCode && testPath(file, "googlebot", "/").allowed)
    checks.push({
      level: "advice",
      text: "Style sheets or scripts may be blocked. Google needs them to see the page as people do.",
    });
  checks.push(
    ...file.issues.map(({ line, message }) => ({
      level: "advice" as const,
      text: `Line ${line}: ${message}`,
    })),
  );
  if (!file.sitemaps.length)
    checks.push({
      level: "advice",
      text: "No sitemap is listed. A Sitemap line helps search engines find it.",
    });
  if (!checks.length)
    checks.push({ level: "good", text: "Every line can be read." });
  return checks;
};

export type Bot = {
  agent: string;
  owner: string;
  /** What the owner says the crawler is for. */
  purpose: string;
  use: "training" | "search";
};

/**
 * Crawlers of AI companies that their owners tell sites to control through robots.txt.
 * Checked on 2026-12-28 on the owners' own pages: developers.openai.com/api/docs/bots,
 * support.claude.com (article 8896518), developers.google.com/crawling (common crawlers),
 * support.apple.com/119829, commoncrawl.org/ccbot, developers.facebook.com (web crawlers),
 * developer.amazon.com/amazonbot and docs.perplexity.ai/guides/bots.
 * Fetchers that act for a person, such as ChatGPT-User, may ignore the file and are left out.
 */
export const AI_BOTS: readonly Bot[] = [
  { agent: "GPTBot", owner: "OpenAI", purpose: "Training", use: "training" },
  {
    agent: "ClaudeBot",
    owner: "Anthropic",
    purpose: "Training",
    use: "training",
  },
  {
    agent: "Google-Extended",
    owner: "Google",
    purpose: "Use in Gemini",
    use: "training",
  },
  {
    agent: "Applebot-Extended",
    owner: "Apple",
    purpose: "Training",
    use: "training",
  },
  {
    agent: "meta-externalagent",
    owner: "Meta",
    purpose: "Training and products",
    use: "training",
  },
  {
    agent: "Amazonbot",
    owner: "Amazon",
    purpose: "Products, may train",
    use: "training",
  },
  {
    agent: "CCBot",
    owner: "Common Crawl",
    purpose: "Open web archive",
    use: "training",
  },
  {
    agent: "OAI-SearchBot",
    owner: "OpenAI",
    purpose: "ChatGPT search",
    use: "search",
  },
  {
    agent: "Claude-SearchBot",
    owner: "Anthropic",
    purpose: "Claude search",
    use: "search",
  },
  {
    agent: "PerplexityBot",
    owner: "Perplexity",
    purpose: "Perplexity search",
    use: "search",
  },
];

export type Plan = {
  /** Whether crawlers in general may visit; "none" keeps a test site out. */
  access: "all" | "none";
  /** One path per line. */
  blocked: string;
  allowed: string;
  /** Crawlers to keep out altogether. */
  bots: readonly string[];
  /** One address per line. */
  sitemaps: string;
};

/** Splits a box into its filled lines. */
const linesOf = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/** Cuts a whole address down to its path, and adds the slash that a path needs at its start. */
const asPath = (text: string): string =>
  /^(?:https?:\/\/|www\.)/i.test(text)
    ? (pathOf(text) ?? text)
    : /^[/*]/.test(text)
      ? text
      : `/${text}`;

/** Writes a robots.txt from the choices on the page. */
export const writeRobots = (plan: Plan): string => {
  const blocked = linesOf(plan.blocked).map(asPath);
  const allowed = linesOf(plan.allowed).map(asPath);
  const main =
    plan.access === "none"
      ? ["User-agent: *", "Disallow: /"]
      : [
          "User-agent: *",
          ...allowed.map((path) => `Allow: ${path}`),
          ...blocked.map((path) => `Disallow: ${path}`),
          // A group needs a rule. An empty Disallow blocks nothing.
          ...(allowed.length + blocked.length ? [] : ["Disallow:"]),
        ];
  // With everyone kept out, naming single crawlers adds nothing.
  const bots =
    plan.access === "none" || !plan.bots.length
      ? []
      : [
          "",
          "# AI crawlers",
          ...plan.bots.map((agent) => `User-agent: ${agent}`),
          "Disallow: /",
        ];
  const sitemaps = linesOf(plan.sitemaps);
  return [
    ...main,
    ...bots,
    ...(sitemaps.length
      ? ["", ...sitemaps.map((address) => `Sitemap: ${address}`)]
      : []),
    "",
  ].join("\n");
};
