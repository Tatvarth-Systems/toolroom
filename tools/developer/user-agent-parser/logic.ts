export type BotKind =
  | "Search engine"
  | "AI crawler"
  | "AI assistant"
  | "Link preview"
  | "SEO tool"
  | "Monitoring"
  | "Program or script"
  | "Automated browser"
  | "Other bot";

export type Agent = {
  browser?: { name: string; version?: string };
  engine?: { name: string; version?: string };
  system?: { name: string; version?: string };
  device: { type: string; model?: string };
  bot?: { name: string; kind: BotKind };
  notes: string[];
};

/** Automated clients, most specific first. */
const BOTS: [RegExp, string, BotKind][] = [
  [/Google-InspectionTool/i, "Google Search Console test", "Search engine"],
  [/AdsBot-Google/i, "Google Ads bot", "Other bot"],
  [/Googlebot/i, "Googlebot", "Search engine"],
  [/bingbot/i, "Bingbot", "Search engine"],
  [/DuckDuckBot/i, "DuckDuckBot", "Search engine"],
  [/YandexBot/i, "YandexBot", "Search engine"],
  [/Baiduspider/i, "Baiduspider", "Search engine"],
  [/Applebot/i, "Applebot", "Search engine"],
  [/PetalBot/i, "PetalBot", "Search engine"],
  [/OAI-SearchBot/i, "OpenAI search bot", "Search engine"],
  [/GPTBot/i, "GPTBot (OpenAI)", "AI crawler"],
  [/ChatGPT-User/i, "ChatGPT, for a user", "AI assistant"],
  [/Claude-User/i, "Claude, for a user", "AI assistant"],
  [/Claude-SearchBot/i, "Claude search bot", "Search engine"],
  [/ClaudeBot|anthropic-ai/i, "ClaudeBot (Anthropic)", "AI crawler"],
  [/Perplexity-User/i, "Perplexity, for a user", "AI assistant"],
  [/PerplexityBot/i, "PerplexityBot", "Search engine"],
  [/CCBot/i, "Common Crawl", "AI crawler"],
  [/Bytespider/i, "Bytespider (ByteDance)", "AI crawler"],
  [/meta-externalagent/i, "Meta AI crawler", "AI crawler"],
  [/Amazonbot/i, "Amazonbot", "AI crawler"],
  [/facebookexternalhit|facebookcatalog/i, "Facebook", "Link preview"],
  [/Twitterbot/i, "X (Twitter)", "Link preview"],
  [/LinkedInBot/i, "LinkedIn", "Link preview"],
  [/Slackbot|Slack-ImgProxy/i, "Slack", "Link preview"],
  [/TelegramBot/i, "Telegram", "Link preview"],
  [/Discordbot/i, "Discord", "Link preview"],
  [/^WhatsApp\//i, "WhatsApp", "Link preview"],
  [/Pinterestbot/i, "Pinterest", "Link preview"],
  [/AhrefsBot/i, "AhrefsBot", "SEO tool"],
  [/SemrushBot/i, "SemrushBot", "SEO tool"],
  [/MJ12bot/i, "MJ12bot (Majestic)", "SEO tool"],
  [/DotBot/i, "DotBot (Moz)", "SEO tool"],
  [/Screaming Frog/i, "Screaming Frog", "SEO tool"],
  [/UptimeRobot/i, "UptimeRobot", "Monitoring"],
  [/Pingdom/i, "Pingdom", "Monitoring"],
  [/StatusCake/i, "StatusCake", "Monitoring"],
  [/kube-probe/i, "Kubernetes health check", "Monitoring"],
  [/ELB-HealthChecker/i, "AWS load balancer check", "Monitoring"],
  [/Chrome-Lighthouse/i, "Lighthouse", "Monitoring"],
  [/HeadlessChrome/i, "Headless Chrome", "Automated browser"],
  [/PhantomJS/i, "PhantomJS", "Automated browser"],
  [/^curl\//i, "curl", "Program or script"],
  [/^Wget\//i, "Wget", "Program or script"],
  [/PostmanRuntime/i, "Postman", "Program or script"],
  [/python-requests/i, "Python Requests", "Program or script"],
  [/python-httpx/i, "Python HTTPX", "Program or script"],
  [/Python-urllib|aiohttp/i, "Python", "Program or script"],
  [/Scrapy/i, "Scrapy", "Program or script"],
  [/^axios\//i, "Axios", "Program or script"],
  [/^node(?:-fetch|$)|^undici/i, "Node.js", "Program or script"],
  [/Go-http-client/i, "Go", "Program or script"],
  [/^okhttp\//i, "OkHttp (Android or Java app)", "Program or script"],
  [/^Java\/|Apache-HttpClient/i, "Java", "Program or script"],
  [/GuzzleHttp/i, "Guzzle (PHP)", "Program or script"],
  [/libwww-perl/i, "Perl", "Program or script"],
  [/^Ruby/i, "Ruby", "Program or script"],
  [/CFNetwork\//i, "App on an Apple device", "Program or script"],
];

/** Browsers by the token that identifies them; ones built on Chrome or Safari come before those. */
const BROWSERS: [RegExp, string][] = [
  [/\bFBA[NV]\/|\bFB_IAB\//, "Facebook app"],
  [/\bInstagram ([\d.]+)/, "Instagram app"],
  [/\bLinkedInApp\b/, "LinkedIn app"],
  [/\bSnapchat\/([\d.]+)/, "Snapchat app"],
  [/\bGSA\/([\d.]+)/, "Google app"],
  [/\bEdg(?:e|A|iOS)?\/([\d.]+)/, "Microsoft Edge"],
  [/\b(?:OPR|OPT|OPiOS)\/([\d.]+)/, "Opera"],
  [/\bOpera Mini\/([\d.]+)/, "Opera Mini"],
  [/\bSamsungBrowser\/([\d.]+)/, "Samsung Internet"],
  [/\bUCBrowser\/([\d.]+)/, "UC Browser"],
  [/\bMiuiBrowser\/([\d.]+)/, "Mi Browser"],
  [/\bHuaweiBrowser\/([\d.]+)/, "Huawei Browser"],
  [/\bYaBrowser\/([\d.]+)/, "Yandex Browser"],
  [/\bVivaldi\/([\d.]+)/, "Vivaldi"],
  [/\bDuckDuckGo\/([\d.]+)|\bDdg\/([\d.]+)/, "DuckDuckGo"],
  [/\bElectron\/([\d.]+)/, "Electron app"],
  [/\bFxiOS\/([\d.]+)/, "Firefox"],
  [/\bCriOS\/([\d.]+)/, "Chrome"],
  [/\bFirefox\/([\d.]+)/, "Firefox"],
  [/; wv\).*\bChrome\/([\d.]+)/, "Android app (WebView)"],
  [/\bChromium\/([\d.]+)/, "Chromium"],
  [/\b(?:Headless)?Chrome\/([\d.]+)/, "Chrome"],
  [/\bAndroid\b.*\bVersion\/([\d.]+)/, "Android Browser"],
  [/\bVersion\/([\d.]+).*\bSafari\//, "Safari"],
  [/\bMSIE ([\d.]+)|\bTrident\/.*\brv:([\d.]+)/, "Internet Explorer"],
  [
    /\b(?:iPhone|iPad|iPod)\b.*\bAppleWebKit\//,
    "App on iPhone or iPad (WebView)",
  ],
];

const WINDOWS: Record<string, string> = {
  "10.0": "10 or 11",
  "6.3": "8.1",
  "6.2": "8",
  "6.1": "7",
  "6.0": "Vista",
  "5.1": "XP",
};

/** Finds the operating system. */
const readSystem = (text: string): Agent["system"] => {
  const windows = /Windows NT ([\d.]+)/.exec(text);
  if (windows)
    return { name: "Windows", version: WINDOWS[windows[1]] ?? windows[1] };
  if (/Windows Phone/.test(text)) return { name: "Windows Phone" };
  const ios = /(?:iPhone|iPad|iPod).*? OS ([\d_]+)/.exec(text);
  if (ios)
    return {
      name: /iPad/.test(text) ? "iPadOS" : "iOS",
      version: ios[1].replaceAll("_", "."),
    };
  const android = /Android(?: ([\d.]+))?/.exec(text);
  if (android) return { name: "Android", version: android[1] };
  const mac = /Mac OS X ([\d_.]+)/.exec(text);
  if (mac) return { name: "macOS", version: mac[1].replaceAll("_", ".") };
  const other: [RegExp, string][] = [
    [/\bCrOS\b/, "ChromeOS"],
    [/\bTizen\b/, "Tizen"],
    [/\bWeb0S\b|\bwebOS\b/i, "webOS"],
    [/\bKAIOS\b/i, "KaiOS"],
    [/\bUbuntu\b/, "Ubuntu Linux"],
    [/\bLinux\b|\bX11\b/, "Linux"],
  ];
  const name = other.find(([pattern]) => pattern.test(text))?.[1];
  return name ? { name } : undefined;
};

/** Finds the engine that draws the page. */
const readEngine = (text: string): Agent["engine"] => {
  const chrome = /\b(?:Headless)?Chrom(?:e|ium)\/([\d.]+)/.exec(text);
  if (chrome && !/\bEdge\//.test(text))
    return { name: "Blink", version: chrome[1] };
  const webkit = /\bAppleWebKit\/([\d.]+)/.exec(text);
  if (webkit)
    return /\bEdge\//.test(text)
      ? { name: "EdgeHTML" }
      : { name: "WebKit", version: webkit[1] };
  const gecko = /\brv:([\d.]+)\) Gecko\//.exec(text);
  if (gecko) return { name: "Gecko", version: gecko[1] };
  const trident = /\bTrident\/([\d.]+)/.exec(text);
  return trident ? { name: "Trident", version: trident[1] } : undefined;
};

/** Finds the kind of device and, on Android, its model. */
const readDevice = (text: string): Agent["device"] => {
  if (/\biPhone\b/.test(text)) return { type: "Phone", model: "Apple iPhone" };
  if (/\biPod\b/.test(text)) return { type: "Phone", model: "Apple iPod" };
  if (/\biPad\b/.test(text)) return { type: "Tablet", model: "Apple iPad" };
  if (
    /\b(?:SMART-TV|SmartTV|Smart TV|AppleTV|GoogleTV|BRAVIA|AFT[A-Z]+|CrKey|Web0S)\b/i.test(
      text,
    )
  )
    return { type: "TV" };
  if (/\bAndroid\b/.test(text)) {
    const model =
      /Android [\d.]+; (?:[a-z]{2}[-_][a-z]{2}; )?([^;)]+?)(?: Build\/[^;)]*)?[;)]/i
        .exec(text)?.[1]
        .trim();
    // Chrome writes K for every phone, and Firefox writes only the type.
    const known =
      model && !/^(?:K|wv|Mobile|Tablet|U|rv:.*)$/.test(model)
        ? model
        : undefined;
    return { type: /\bMobile\b/.test(text) ? "Phone" : "Tablet", model: known };
  }
  if (/\bMobi/.test(text)) return { type: "Phone" };
  if (/Windows NT|Macintosh|X11|CrOS|Linux/.test(text))
    return { type: "Computer" };
  return { type: "Unknown" };
};

/** Lists what the text can't tell, because browsers send fixed values on purpose. */
const findNotes = (text: string, agent: Omit<Agent, "notes">): string[] => {
  const notes: string[] = [];
  if (agent.bot)
    notes.push(
      "Any program can send this text. To be sure a crawler is genuine, check its IP address against the list its owner publishes.",
    );
  if (/Windows NT 10\.0/.test(text))
    notes.push("Windows 10 and Windows 11 send the same text.");
  if (/Mac OS X 10[_.]15[_.]7/.test(text))
    notes.push(
      "Browsers send macOS 10.15.7 on every newer version of macOS too. Safari on an iPad also sends this text by default.",
    );
  if (
    /\b(?:iPhone|iPad|iPod)\b/.test(text) &&
    Number(/\bVersion\/(\d+)/.exec(text)?.[1]) >= 26
  )
    notes.push(
      "Since version 26, Safari sends the last iOS version before iOS 26. The device really runs iOS 26 or newer.",
    );
  if (/Android 10; K\)/.test(text))
    notes.push(
      "Chrome sends Android 10 and the model K for every Android device, so the real version and model aren't known.",
    );
  if (/\b(?:Headless)?Chrome\/\d+\.0\.0\.0\b/.test(text))
    notes.push(
      "Only the first number of the version is real. The rest is always 0.",
    );
  return notes;
};

/** Works out the browser, system and device, or the bot, behind a user-agent text. */
export const parseAgent = (text: string): Agent => {
  const found = BOTS.find(([pattern]) => pattern.test(text));
  const bot = found
    ? { name: found[1], kind: found[2] }
    : /(?<!\bcu)bot\b|crawl|spider|slurp|monitoring/i.test(text)
      ? {
          name:
            /[\w.-]*(?:bot|crawler|spider)[\w.-]*/i.exec(text)?.[0] ??
            "Unknown bot",
          kind: "Other bot" as const,
        }
      : undefined;
  let browser: Agent["browser"];
  for (const [pattern, name] of BROWSERS) {
    const match = pattern.exec(text);
    if (!match) continue;
    browser = { name, version: match[1] ?? match[2] };
    break;
  }
  const agent = {
    // A crawler that copies a browser's text isn't that browser.
    browser: bot && bot.kind !== "Automated browser" ? undefined : browser,
    engine: readEngine(text),
    system: readSystem(text),
    device: bot ? { ...readDevice(text) } : readDevice(text),
    bot,
  };
  return { ...agent, notes: findNotes(text, agent) };
};

/** Writes a name with its version. */
export const nameAndVersion = (item?: {
  name: string;
  version?: string;
}): string => (item ? [item.name, item.version].filter(Boolean).join(" ") : "");

/** Reads one user agent per line, taking it out of the quotes of a server log when needed, and counts equal ones. */
export const readAgents = (
  text: string,
): { agent: string; count: number }[] => {
  const counts = new Map<string, number>();
  for (const line of text.split(/\r?\n/)) {
    // The common "combined" log format ends with "referrer" "user agent".
    const agent = (
      /"[^"]*" "([^"]+)"(?: "[^"]*")*\s*$/.exec(line)?.[1] ??
      line.replace(/^\s*(?:user-agent:\s*)?["']?|["']?\s*$/gi, "")
    ).trim();
    if (agent) counts.set(agent, (counts.get(agent) ?? 0) + 1);
  }
  return [...counts]
    .map(([agent, count]) => ({ agent, count }))
    .sort((a, b) => b.count - a.count);
};
