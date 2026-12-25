/** Writes seconds as 1:23.4 or 1:02:03.4. Leave out `places` for whole seconds. */
export const writeTime = (seconds: number, places = 0): string => {
  const unit = 10 ** places;
  // Rounding first keeps 59.96 from becoming 0:60.0.
  const all = Math.round(Math.max(0, seconds) * unit);
  const whole = Math.floor(all / unit);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = String(whole % 60).padStart(2, "0");
  const part = places ? `.${String(all % unit).padStart(places, "0")}` : "";
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}${part}`
    : `${minutes}:${rest}${part}`;
};

/** Reads a time such as 83.5, 1:23.5 or 1:02:03. Undefined when it isn't one. */
export const readTime = (text: string): number | undefined => {
  const parts = text.trim().replace(",", ".").split(":");
  if (parts.length > 3) return undefined;
  const isValid = parts.every((part, index) =>
    index === parts.length - 1
      ? /^(?:\d+\.?\d*|\.\d+)$/.test(part)
      : /^\d+$/.test(part),
  );
  if (!isValid) return undefined;
  // Minutes and seconds below an hour or a minute stay below 60, so that typing slips are noticed.
  if (parts.slice(1).some((part) => Number(part) >= 60)) return undefined;
  return parts.reduce((sum, part) => sum * 60 + Number(part), 0);
};

/** Reads a typed number of seconds, with a point or a comma before the decimals. Undefined when it is none or out of range. */
export const readSeconds = (
  text: string,
  least: number,
  most: number,
): number | undefined => {
  const plain = text.trim().replace(",", ".").replace("\u2212", "-");
  const value = plain ? Number(plain) : NaN;
  return value >= least && value <= most ? value : undefined;
};
