export type Code = { html: string; css: string; js: string };

export type ConsoleLevel = "log" | "info" | "warn" | "error";
export type ConsoleLine = { level: ConsoleLevel; text: string; line?: number };

/** What the preview sends to the page. */
export type PreviewMessage = ConsoleLine & { channel: string };

const LEVELS = new Set<string>(["log", "info", "warn", "error"]);

/** Keeps code from ending the script or style element it is placed in. */
const guard = (code: string, tag: "script" | "style"): string =>
  code.replace(new RegExp(`</(?=${tag})`, "gi"), "<\\/");

/**
 * Runs inside the preview: passes console output and errors to the page. It is turned into
 * text, so it can't use anything from outside itself.
 */
const bridge = (channel: string, firstLine: number) => {
  let sent = 0;
  /** Sends one line, stopping after 500 so a loop can't flood the page. */
  const send = (level: string, text: string, line?: number) => {
    sent += 1;
    if (sent > 501) return;
    parent.postMessage(
      sent > 500
        ? {
            channel,
            level: "warn",
            text: "More than 500 lines. The rest isn't shown.",
          }
        : { channel, level, text: text.slice(0, 5000), line },
      "*",
    );
  };
  /** Writes any value as text. */
  const show = (value: unknown): string => {
    if (typeof value === "string") return value;
    if (typeof value === "function")
      return `function ${value.name || "(no name)"}`;
    if (value instanceof Error) return `${value.name}: ${value.message}`;
    if (value instanceof Element) return value.outerHTML;
    if (value instanceof Map) return `Map ${show([...value])}`;
    if (value instanceof Set) return `Set ${show([...value])}`;
    if (typeof value !== "object" || value === null) return String(value);
    const seen: unknown[] = [];
    try {
      return JSON.stringify(
        value,
        (_, item: unknown) => {
          if (typeof item === "bigint") return `${item}n`;
          if (typeof item === "function") return "(function)";
          if (item === undefined) return "(undefined)";
          if (typeof item === "object" && item !== null) {
            if (seen.includes(item)) return "(seen above)";
            seen.push(item);
          }
          return item;
        },
        2,
      );
    } catch {
      return String(value);
    }
  };
  /** Returns the line in the visitor's own script. */
  const own = (line?: number) =>
    line && line >= firstLine ? line - firstLine + 1 : undefined;

  for (const level of ["log", "info", "warn", "error", "debug"] as const)
    console[level] = (...values: unknown[]) =>
      send(level === "debug" ? "log" : level, values.map(show).join(" "));
  console.table = (value: unknown) => send("log", show(value));
  console.clear = () => {};
  // Dialogs are blocked in the preview, so their text goes to the console.
  window.alert = (value?: unknown) => send("info", `alert: ${show(value)}`);
  window.confirm = (value?: string) => {
    send(
      "info",
      `confirm: ${value}. Dialogs are blocked here, so the answer is false.`,
    );
    return false;
  };
  window.prompt = (value?: string) => {
    send(
      "info",
      `prompt: ${value}. Dialogs are blocked here, so the answer is null.`,
    );
    return null;
  };
  addEventListener("error", (event: ErrorEvent) => {
    if (event.message) send("error", event.message, own(event.lineno));
  });
  addEventListener("unhandledrejection", (event: PromiseRejectionEvent) =>
    send("error", `Promise not handled: ${show(event.reason)}`),
  );
  document.addEventListener("securitypolicyviolation", (event) =>
    send(
      "warn",
      event.blockedURI === "eval"
        ? "eval is blocked in this preview."
        : `Blocked: ${event.blockedURI}. This preview can't load anything from other websites.`,
    ),
  );
  addEventListener("click", (event) => {
    const link = (event.target as Element | null)?.closest?.("a[href]");
    if (!link || event.defaultPrevented) return;
    event.preventDefault();
    const href = link.getAttribute("href")!;
    if (href.startsWith("#"))
      document
        .getElementById(decodeURIComponent(href.slice(1)))
        ?.scrollIntoView();
    else send("info", `Link to ${href}. Links don't open in this preview.`);
  });
  addEventListener("submit", (event) => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    send("info", "The form would be sent now. Nothing leaves this preview.");
  });
};

/** Writes a complete page for the preview, with the script that reports to the console. */
export const buildPreview = (code: Code, channel: string): string => {
  /** Writes the page for a given first line of the visitor's script. */
  const write = (firstLine: number) =>
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><script>(${bridge.toString()})(${JSON.stringify(channel)},${firstLine})</script><style>
${guard(code.css, "style")}
</style></head><body>
${code.html}
<script>
`;
  // The bridge's own length in lines doesn't depend on the number written into it.
  const firstLine = write(0).split("\n").length;
  return `${write(firstLine)}${guard(code.js, "script")}\n</script></body></html>`;
};

/** Writes a clean page to download, without anything from the preview. */
export const buildPage = ({ html, css, js }: Code): string =>
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My page</title>
${css.trim() ? `<style>\n${guard(css.trim(), "style")}\n</style>\n` : ""}</head>
<body>
${html.trim()}
${js.trim() ? `<script>\n${guard(js.trim(), "script")}\n</script>\n` : ""}</body>
</html>
`;

/** Reads a message from the preview, ignoring anything that isn't from the current run. */
export const readMessage = (
  data: unknown,
  channel: string,
): ConsoleLine | undefined => {
  if (typeof data !== "object" || data === null) return undefined;
  const message = data as Partial<PreviewMessage>;
  if (
    message.channel !== channel ||
    typeof message.text !== "string" ||
    !LEVELS.has(message.level ?? "")
  )
    return undefined;
  return {
    level: message.level!,
    text: message.text,
    line: typeof message.line === "number" ? message.line : undefined,
  };
};
