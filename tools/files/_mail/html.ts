/** Finds the name of a site in a text that looks like an address, or gives nothing. */
export const hostInText = (text: string): string | undefined =>
  /^(?:https?:\/\/)?((?:[\w-]+\.)+[a-z]{2,24})(?:[/:?#]\S*)?$/i
    .exec(text.trim())?.[1]
    .toLowerCase();

/** Takes the part of a site's name that has to be the same for two names to belong together. */
const owner = (host: string): string => {
  const parts = host.toLowerCase().split(".");
  // In names such as shop.co.in, the last two parts belong to nobody.
  const isShort =
    parts.length > 2 &&
    parts.at(-1)!.length === 2 &&
    /^(co|com|org|net|gov|ac|edu|or|ne)$/.test(parts.at(-2)!);
  return parts.slice(isShort ? -3 : -2).join(".");
};

/** Tells whether a link shows one site and leads to another. */
export const isMisleading = (text: string, address: string): boolean => {
  const shown = hostInText(text);
  if (!shown || !/^https?:/i.test(address)) return false;
  try {
    return owner(new URL(address).hostname) !== owner(shown);
  } catch {
    return false;
  }
};

/** Writes text so that it can stand in a page. */
export const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Turns plain text into a page with its line breaks. */
export const textToHtml = (text: string): string =>
  `<pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.5 system-ui,sans-serif;margin:0">${escapeHtml(text)}</pre>`;

/**
 * Takes out of CSS whatever would load something from the internet.
 * `onRemote` hears about each, `find` gives the picture for a name from the email.
 */
export const cleanCss = (
  css: string,
  onRemote: () => void,
  find: (id: string) => string | undefined,
): string =>
  css
    .replace(/@import[^;]*(;|$)/gi, () => {
      onRemote();
      return "";
    })
    .replace(
      /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi,
      (_, a?: string, b?: string, c?: string) => {
        const address = (a ?? b ?? c ?? "").trim();
        if (/^data:image\//i.test(address)) return `url("${address}")`;
        const own = /^cid:/i.test(address) ? find(address.slice(4)) : undefined;
        if (own) return `url("${own}")`;
        if (/^(https?:)?\/\//i.test(address)) onRemote();
        return "none";
      },
    );
