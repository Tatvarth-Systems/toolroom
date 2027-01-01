import {
  innerUrl,
  isTracking,
  readQuery,
  withParams,
} from "@/tools/developer/url-parser/logic";
import { trimLink } from "@/tools/text/url-extractor/logic";

export type CleanedLink = {
  before: string;
  after: string;
  /** Names of the parameters that were taken out. */
  removed: string[];
  /** Sites that would have noted the click on the way. */
  skipped: string[];
  /** Set for short links, whose target only the service knows. */
  short: boolean;
};

export type Cleaned = { text: string; links: CleanedLink[] };

type SiteRule = {
  host: RegExp;
  params: RegExp;
  /** Takes tracking out of the path. */
  path?: (path: string) => string;
};

/** Parameters that only mean tracking on certain sites. */
const SITES: readonly SiteRule[] = [
  {
    host: /(?:^|\.)amazon\.[a-z.]{2,6}$/,
    params:
      /^(?:ref_?|pf_rd_\w+|pd_rd_\w+|qid|sr|crid|sprefix|dib|dib_tag|content-id|_encoding|cv_ct_cx|social_share|starsLeft|skipTwisterOG|smid_ref)$/,
    path: (path) => path.replace(/\/ref=[^/]*$/, ""),
  },
  {
    host: /(?:^|\.)flipkart\.com$/,
    params:
      /^(?:lid|srno|otracker\d*|ssid|qH|ppt|ppn|iid|fm|_refId|_appId|cmpid)$/,
  },
  { host: /(?:^|\.)(?:youtube\.com|youtu\.be)$/, params: /^(?:feature|pp)$/ },
  { host: /(?:^|\.)(?:twitter|x)\.com$/, params: /^(?:s|t|cxt|ref_\w+)$/ },
  {
    host: /(?:^|\.)(?:facebook|instagram|threads)\.(?:com|net)$/,
    params:
      /^(?:mibextid|rdid|share_url|__cft__\[\d+\]|__tn__|__xts__\[\d+\]|paipv|eav|xmt|slof|refsrc|_rdr|hoisted_section_header_type)$/,
  },
  {
    host: /(?:^|\.)linkedin\.com$/,
    params:
      /^(?:trk|trackingId|lipi|rcm|refId|midToken|midSig|trkEmail|eid|otpToken)$/,
  },
  {
    host: /(?:^|\.)tiktok\.com$/,
    params:
      /^(?:_t|_r|is_from_webapp|is_copy_url|sender_device|share_\w+|tt_from|u_code|web_id)$/,
  },
  { host: /(?:^|\.)reddit\.com$/, params: /^(?:share_id|rdt|correlation_id)$/ },
  {
    host: /(?:^|\.)google\.[a-z.]{2,6}$/,
    params:
      /^(?:ved|ei|sca_esv|sxsrf|gs_lcp|gs_lcrp|gs_lp|uact|oq|aqs|sclient|source|sourceid|usg|biw|bih|rlz|iflsig|opi)$/,
  },
  {
    host: /(?:^|\.)aliexpress\.[a-z.]{2,6}$/,
    params: /^(?:scm|pvid|algo_\w+|gps-id|pdp_\w+|curPageLogUid|utparam)$/,
  },
  {
    host: /(?:^|\.)ebay\.[a-z.]{2,6}$/,
    params: /^(?:_trkparms|_trksid|amdata)$/,
  },
];

/** Parameters that pay whoever shared the link, per site. */
const AFFILIATE: readonly { host: RegExp; params: RegExp }[] = [
  {
    host: /(?:^|\.)amazon\.[a-z.]{2,6}$/,
    params: /^(?:tag|linkCode|linkId|ascsubtag|creative|creativeASIN|camp)$/,
  },
  { host: /(?:^|\.)flipkart\.com$/, params: /^(?:affid|affExtParam\d)$/ },
  {
    host: /(?:^|\.)aliexpress\.[a-z.]{2,6}$/,
    params: /^(?:aff_\w+|sk)$/,
  },
  {
    host: /(?:^|\.)ebay\.[a-z.]{2,6}$/,
    params: /^(?:mkcid|mkrid|siteid|campid|customid|toolid|mkevt)$/,
  },
];

/** Pages that only pass visitors on, with the parameter that holds the target. */
const REDIRECTS: readonly { address: RegExp; params: readonly string[] }[] = [
  { address: /^(?:www\.)?google\.[a-z.]{2,6}\/url$/, params: ["q", "url"] },
  {
    address:
      /^lm?\.(?:facebook|instagram|messenger|threads)\.com\/(?:l\.php)?$/,
    params: ["u"],
  },
  {
    address: /^(?:www\.|m\.)?facebook\.com\/(?:l\.php|flx\/warn\/?)$/,
    params: ["u"],
  },
  { address: /^(?:www\.|m\.)?youtube\.com\/redirect$/, params: ["q"] },
  { address: /^out\.reddit\.com\//, params: ["url"] },
  {
    address: /^(?:www\.)?linkedin\.com\/(?:redir\/redirect|safety\/go)\/?$/,
    params: ["url"],
  },
  { address: /^(?:www\.)?duckduckgo\.com\/l\/$/, params: ["uddg"] },
  { address: /^steamcommunity\.com\/linkfilter\/?$/, params: ["u", "url"] },
  { address: /^t\.umblr\.com\/redirect$/, params: ["z"] },
  { address: /^slack-redir\.net\/link$/, params: ["url"] },
  {
    address: /^[\w.]+\.safelinks\.protection\.outlook\.com\//,
    params: ["url"],
  },
];

export const SHORTENERS =
  /^(?:bit\.ly|t\.co|tinyurl\.com|goo\.gl|amzn\.to|amzn\.in|lnkd\.in|cutt\.ly|is\.gd|v\.gd|ow\.ly|rb\.gy|buff\.ly|t\.ly|shorturl\.at|fkrt\.it|dl\.flipkart\.com|youtube\.app\.goo\.gl|maps\.app\.goo\.gl|vm\.tiktok\.com|pin\.it|fb\.me|rebrand\.ly|s\.id|tiny\.cc|wa\.link)$/;

/** Reads the host of a link, or gives undefined when it isn't valid. */
const readHost = (link: string): string | undefined => {
  try {
    return new URL(link).hostname;
  } catch {
    return undefined;
  }
};

/** Returns the address inside a link that only passes visitors on. */
export const unwrap = (link: string): string | undefined => {
  const url = new URL(link);
  const address = url.hostname + url.pathname;
  // Proofpoint, used by many offices, writes the address into the path.
  const proofpoint =
    /^urldefense\.(?:com|proofpoint\.com)\/v3\/__(.+?)__;/.exec(
      link.replace(/^https?:\/\//i, ""),
    );
  // An asterisk stands for a letter it keeps elsewhere, so such links stay as they are.
  if (proofpoint)
    return proofpoint[1].includes("*") ? undefined : innerUrl(proofpoint[1]);
  const amp =
    /^(?:www\.)?google\.[a-z.]{2,6}\/amp\/(s\/)?([^/]+\.[^/]+\/.*)$/.exec(
      address,
    );
  if (amp) return `http${amp[1] ? "s" : ""}://${amp[2]}${url.search}`;
  const rule = REDIRECTS.find((item) => item.address.test(address));
  if (!rule) return undefined;
  for (const { key, value } of readQuery(url.search))
    if (rule.params.includes(key)) {
      const target = innerUrl(value);
      if (target && readHost(target)) return target;
    }
  return undefined;
};

/** Cleans one link: goes past redirect pages, then takes out tracking parameters. */
export const cleanLink = (before: string, affiliate: boolean): CleanedLink => {
  let link = before;
  let host = readHost(link);
  const removed: string[] = [];
  const skipped: string[] = [];
  for (let step = 0; host && step < 5; step++) {
    const target = unwrap(link);
    if (!target) break;
    skipped.push(host);
    link = target;
    host = readHost(link);
  }
  if (!host)
    return { before, after: before, removed, skipped: [], short: false };

  const name = host;
  const sites = [...SITES, ...(affiliate ? AFFILIATE : [])].filter((site) =>
    site.host.test(name),
  );
  const [, base, query, hash = ""] = /^([^?#]*)(?:\?([^#]*))?(#[\s\S]*)?$/.exec(
    link,
  )!;
  const params = readQuery(query ?? "");
  const kept = params.filter(({ key }) => {
    if (!isTracking(key) && !sites.some((site) => site.params.test(key)))
      return true;
    removed.push(key);
    return false;
  });
  let after = kept.length === params.length ? link : withParams(link, kept);
  // Some shops write the campaign behind the #.
  const marks = /^#(?:[\w.-]+=[^&]*)(?:&[\w.-]+=[^&]*)*$/.test(hash)
    ? readQuery(hash.slice(1))
    : [];
  if (
    marks.length &&
    marks.every(({ key }) => isTracking(key) || key === "xtor")
  ) {
    removed.push(...marks.map(({ key }) => key));
    after = after.slice(0, -hash.length);
  }
  for (const site of SITES) {
    if (!site.path || !site.host.test(name)) continue;
    const path = site.path(base);
    if (path === base) continue;
    removed.push("ref");
    after = path + after.slice(base.length);
  }
  return {
    before,
    after,
    removed: [...new Set(removed)],
    skipped,
    short: SHORTENERS.test(name),
  };
};

/** Cleans every link in a text and leaves the rest of the text as it is. */
export const cleanText = (source: string, affiliate: boolean): Cleaned => {
  const links: CleanedLink[] = [];
  const text = source.replace(/\bhttps?:\/\/[^\s<>"'`{}|\\^]+/giu, (raw) => {
    const found = trimLink(raw);
    // trimLink writes &amp; as &, so the rest is looked up in the same form.
    const rest = raw.replace(/&amp;/g, "&").slice(found.length);
    const link = cleanLink(found, affiliate);
    links.push(link);
    return link.after === found ? raw : link.after + rest;
  });
  return { text, links };
};
