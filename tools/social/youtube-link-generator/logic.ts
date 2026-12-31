export type Target =
  | {
      kind: "video";
      id: string;
      playlist?: string;
      /** Start time in the pasted link, in seconds. */
      start?: number;
      isShort: boolean;
    }
  | { kind: "playlist"; id: string }
  | { kind: "channel"; path: string };

const VIDEO_ID = /^[\w-]{11}$/;
const LIST_ID = /^[\w-]{12,}$/;

/** Reads a time such as 2:30, 1:02:03, 150 or 2m30s as seconds. */
export const readTime = (text: string): number | undefined => {
  const time = text.trim().toLowerCase();
  if (/^\d+(?::[0-5]?\d){1,2}$/.test(time))
    return time.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);
  const match = /^(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+)s?)?$/.exec(time);
  if (!time || !match) return undefined;
  const [hours, minutes, seconds] = match.slice(1).map((n) => Number(n ?? 0));
  return hours * 3600 + minutes * 60 + seconds;
};

/** Writes seconds as 2:30 or 1:02:03. */
export const writeTime = (total: number): string => {
  const [hours, minutes, seconds] = [
    Math.floor(total / 3600),
    Math.floor(total / 60) % 60,
    total % 60,
  ];
  const tail = String(seconds).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${tail}`
    : `${minutes}:${tail}`;
};

/** Words in the place of an ID that are as long as one. */
const NOT_IDS: ReadonlySet<string> = new Set(["videoseries", "live_stream"]);

/** Finds out which video, playlist or channel a link leads to. */
export const readYoutube = (text: string): Target | undefined => {
  const input = text.trim();
  if (/^@[^\s/?#]{3,}$/u.test(input)) return { kind: "channel", path: input };
  if (VIDEO_ID.test(input)) return { kind: "video", id: input, isShort: false };
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return undefined;
  }
  const host = url.hostname.replace(/^(?:www|m|music)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  const list = url.searchParams.get("list") ?? "";
  const playlist = LIST_ID.test(list) ? list : undefined;
  let id: string | undefined;
  if (host === "youtu.be") id = parts[0];
  else if (host !== "youtube.com" && host !== "youtube-nocookie.com")
    return undefined;
  else if (parts[0] === "watch") id = url.searchParams.get("v") ?? "";
  else if (/^(?:shorts|embed|live|v)$/.test(parts[0] ?? "")) id = parts[1];
  else if (parts[0]?.startsWith("@") && parts[0].length > 3)
    return { kind: "channel", path: decodeURI(parts[0]) };
  else if (/^(?:channel|c|user)$/.test(parts[0] ?? "") && parts[1])
    return { kind: "channel", path: `${parts[0]}/${parts[1]}` };
  const channel = url.searchParams.get("channel");
  if (id === "live_stream" && channel && /^UC[\w-]{22}$/.test(channel))
    return { kind: "channel", path: `channel/${channel}` };
  if (id && VIDEO_ID.test(id) && !NOT_IDS.has(id))
    return {
      kind: "video",
      id,
      playlist,
      start:
        readTime(
          url.searchParams.get("t") ?? url.searchParams.get("start") ?? "",
        ) || undefined,
      isShort: parts[0] === "shorts",
    };
  return playlist ? { kind: "playlist", id: playlist } : undefined;
};

/** Writes a query from the values that are set. */
const query = (values: Record<string, string | number | undefined>): string => {
  const set = Object.entries(values).filter(([, value]) => value);
  return set.length
    ? `?${set.map(([key, value]) => `${key}=${value}`).join("&")}`
    : "";
};

/** Writes the short link of a video. */
export const shortLink = (id: string, start = 0, list?: string): string =>
  `https://youtu.be/${id}${query({ list, t: start })}`;

/** Writes the full link of a video, which opens the normal player for Shorts too. */
export const watchLink = (id: string, start = 0, list?: string): string =>
  `https://www.youtube.com/watch${query({ v: id, list, t: start ? `${start}s` : "" })}`;

/** Writes the link of a playlist. */
export const playlistLink = (id: string): string =>
  `https://www.youtube.com/playlist?list=${id}`;

/** Writes a channel link, on request with the question whether to subscribe. */
export const channelLink = (path: string, ask: boolean): string =>
  `https://www.youtube.com/${path}${ask ? "?sub_confirmation=1" : ""}`;

export type EmbedOptions = {
  start: number;
  end: number;
  /** Uses the player that Google calls Privacy Enhanced Mode. */
  isPrivate: boolean;
  captions: boolean;
  loop: boolean;
  hideControls: boolean;
  /** Upright, as Shorts are. */
  isTall: boolean;
  title: string;
};

/** Escapes text for an HTML attribute. */
const escapeAttribute = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** Writes the HTML that shows a video or a playlist on a website. */
export const embedCode = (
  target: { video?: string; playlist?: string },
  options: EmbedOptions,
): string => {
  const { video, playlist } = target;
  const host = options.isPrivate ? "youtube-nocookie" : "youtube";
  const address = `https://www.${host}.com/embed${video ? `/${video}` : ""}${query(
    {
      listType: playlist && "playlist",
      list: playlist,
      start: video && options.start,
      end: video && options.end,
      cc_load_policy: Number(options.captions),
      loop: Number(options.loop),
      // A single video repeats only when it is also its own playlist.
      playlist: options.loop && !playlist ? video : undefined,
      controls: options.hideControls ? "0" : undefined,
    },
  )}`;
  const title = options.title.trim() || "YouTube video";
  const shape = options.isTall
    ? "width:100%;max-width:360px;aspect-ratio:9/16;border:0"
    : "width:100%;aspect-ratio:16/9;border:0";
  return `<iframe src="${address.replace(/&/g, "&amp;")}" title="${escapeAttribute(title)}" style="${shape}" loading="lazy" allow="encrypted-media; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
};
