/** Writes a number with at least two digits. */
const two = (value: number | string): string => String(value).padStart(2, "0");

/** Reads a date as PDF writes it, such as "D:20261223170500+05'30'", as ISO text in its own time zone. */
export const readPdfDate = (text: string): string | undefined => {
  const match =
    /^\s*(?:D:)?(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?(\d{2})?\s*(?:(Z)|([+-])(\d{2})'?(\d{2})?)?/.exec(
      text,
    );
  if (!match) return undefined;
  const [, year, month = "01", day = "01", hour = "00", minute = "00"] = match;
  const [second = "00", utc, sign, zoneHour, zoneMinute = "00"] =
    match.slice(6);
  const local = `${year}-${month}-${day}T${hour}:${minute}:${second}`;
  if (Number.isNaN(Date.parse(`${local}Z`))) return undefined;
  if (sign) return `${local}${sign}${zoneHour}:${zoneMinute}`;
  return utc ? `${local}Z` : local;
};

/** Writes ISO text as a PDF date. */
export const writePdfDate = (iso: string): string => {
  const [, local, zone = ""] =
    /^(\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?)(?:\.\d+)?(.*)$/.exec(iso) ?? [];
  if (!local) return "";
  const digits = local.replace(/\D/g, "").padEnd(14, "0");
  const [, sign, hour, minute] = /^([+-])(\d\d):?(\d\d)$/.exec(zone) ?? [];
  return `D:${digits}${sign ? `${sign}${hour}'${minute}'` : zone === "Z" ? "Z" : ""}`;
};

/** Adds the time zone of this device to a local time such as "2026-12-23T17:05". */
export const withZone = (local: string): string => {
  const minutes = -new Date(local).getTimezoneOffset();
  if (Number.isNaN(minutes)) return "";
  const size = Math.abs(minutes);
  const full = local.length === 16 ? `${local}:00` : local.slice(0, 19);
  return `${full}${minutes < 0 ? "-" : "+"}${two(Math.floor(size / 60))}:${two(size % 60)}`;
};

/** Writes ISO text for reading, as the clock showed it where the file was made. */
export const showDate = (iso: string): string => {
  const zone = /(?:Z|[+-]\d\d:\d\d)$/.exec(iso)?.[0] ?? "";
  const local = new Date(`${iso.slice(0, 19)}Z`);
  if (Number.isNaN(local.getTime())) return iso;
  const text = local.toLocaleString("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "UTC",
  });
  return `${text}${zone && ` (UTC${zone === "Z" ? "" : zone})`}`;
};
