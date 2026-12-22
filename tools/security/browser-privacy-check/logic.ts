import {
  nameAndVersion,
  parseAgent,
} from "@/tools/developer/user-agent-parser/logic";

/** Everything the page reads from the browser. Missing values aren't offered by it. */
export type Reading = {
  agent: string;
  languages: readonly string[];
  zone: string;
  offset: number;
  screen: { width: number; height: number; depth: number; ratio: number };
  window: { width: number; height: number };
  cores?: number;
  memory?: number;
  touch: number;
  graphics?: string;
  fonts: readonly string[];
  /** Fingerprint of a hidden drawing. */
  drawing?: string;
  dark: boolean;
  lessMotion: boolean;
  cookies: boolean;
  /** Global Privacy Control, a request not to sell or share data. */
  optOut: boolean;
  network?: string;
  referrer: string;
};

export type Item = { label: string; value: string; why: string };

/** Writes an offset from UTC in minutes, as browsers give it, such as "UTC+05:30". */
export const formatOffset = (minutes: number): string => {
  const ahead = -minutes;
  const size = Math.abs(ahead);
  return `UTC${ahead < 0 ? "−" : "+"}${String(Math.floor(size / 60)).padStart(2, "0")}:${String(size % 60).padStart(2, "0")}`;
};

/** Sorts what was read into groups, with what each value tells a website. */
export const describe = (
  reading: Reading,
): { title: string; items: Item[] }[] => {
  const { browser, system, device } = parseAgent(reading.agent);
  const { screen, window: view } = reading;
  const groups: { title: string; items: (Item | false)[] }[] = [
    {
      title: "You",
      items: [
        {
          label: "Languages",
          value: reading.languages.join(", "),
          why: "Hints at where you come from. A rare combination stands out.",
        },
        {
          label: "Time zone",
          value: `${reading.zone} (${formatOffset(reading.offset)})`,
          why: "Tells the region you live in, even through a VPN.",
        },
        {
          label: "Came from",
          value: reading.referrer || "Not told",
          why: "The site whose link you followed to this page.",
        },
        {
          label: "Preferences",
          value: `${reading.dark ? "Dark" : "Light"} design${reading.lessMotion ? ", less motion" : ""}`,
          why: "Meant to adapt pages to you, and one more detail to tell you apart.",
        },
      ],
    },
    {
      title: "Your device",
      items: [
        {
          label: "Browser",
          value: nameAndVersion(browser) || "Not recognised",
          why: "An old version tells which security holes are still open.",
        },
        {
          label: "System",
          value: [nameAndVersion(system), device.model ?? device.type]
            .filter(Boolean)
            .join(", "),
          why: "Many browsers give a fixed version number here on purpose.",
        },
        {
          label: "Screen",
          value: `${screen.width} × ${screen.height}, ${screen.depth} bit, scale ${Number(screen.ratio.toFixed(2))}`,
          why: "Together with the scale it often reveals the model of a phone.",
        },
        {
          label: "Window",
          value: `${view.width} × ${view.height}`,
          why: "The space left by your bookmarks, sidebar and zoom.",
        },
        {
          label: "Touch",
          value: reading.touch
            ? `Up to ${reading.touch} fingers`
            : "No touch screen",
          why: "Tells phones and tablets from computers.",
        },
        reading.cores !== undefined && {
          label: "Processor",
          value: `${reading.cores} cores`,
          why: "Hints at the age and price of your device.",
        },
        reading.memory !== undefined && {
          label: "Memory",
          value: `About ${reading.memory} GB`,
          why: "Rounded by the browser, but still a hint at the price.",
        },
        reading.graphics !== undefined && {
          label: "Graphics",
          value: reading.graphics,
          why: "Often names the exact chip.",
        },
        reading.network !== undefined && {
          label: "Connection",
          value: reading.network,
          why: "Shows roughly how fast your connection is.",
        },
      ],
    },
    {
      title: "Hidden tests",
      items: [
        {
          label: "Fonts found",
          value: reading.fonts.length
            ? `${reading.fonts.length}: ${reading.fonts.join(", ")}`
            : "None of those tried",
          why: "Fonts come with systems and programs, so the list tells what you have installed.",
        },
        reading.drawing !== undefined && {
          label: "Hidden drawing",
          value: reading.drawing,
          why: "The same drawing comes out slightly different on other devices. Some browsers change it on purpose.",
        },
      ],
    },
    {
      title: "Tracking settings",
      items: [
        {
          label: "Cookies",
          value: reading.cookies ? "Allowed" : "Blocked",
          why: "The simplest way to know you again. Deleting them helps, but not against a fingerprint.",
        },
        {
          label: "Privacy signal (GPC)",
          value: reading.optOut ? "Sent" : "Not sent",
          why: "Asks sites not to sell or share your data. In some places they have to respect it.",
        },
      ],
    },
  ];
  return groups.map(({ title, items }) => ({
    title,
    items: items.filter((item) => item !== false),
  }));
};

/** Joins the values that stay the same between visits, as a tracker would. The window size and origin change, so they are left out. */
export const steadyValues = (reading: Reading): string =>
  JSON.stringify([
    reading.agent,
    reading.languages,
    reading.zone,
    reading.screen,
    reading.cores,
    reading.memory,
    reading.touch,
    reading.graphics,
    reading.fonts,
    reading.drawing,
  ]);
