/** An IP address as a number, with its family. */
export type Address = { version: 4 | 6; value: bigint };

/** How many bits an address of each family has. */
export const BITS = { 4: 32, 6: 128 } as const;

/** Reads an IPv4 address with four plain decimal parts. */
const parseIpv4 = (text: string): bigint | undefined => {
  const parts = text.split(".");
  // A leading zero is refused, because some programs read 010 as 8.
  if (
    parts.length !== 4 ||
    parts.some((part) => !/^(?:0|[1-9]\d{0,2})$/.test(part) || +part > 255)
  )
    return undefined;
  return BigInt(parts.reduce((sum, part) => sum * 256 + Number(part), 0));
};

/** Reads an IPv6 address, including the short forms and an IPv4 ending. */
const parseIpv6 = (text: string): bigint | undefined => {
  let source = text;
  const ending = /^(.*:)(\d+\.\d+\.\d+\.\d+)$/.exec(text);
  if (ending) {
    const v4 = parseIpv4(ending[2]);
    if (v4 === undefined) return undefined;
    const hex = v4.toString(16).padStart(8, "0");
    source = `${ending[1]}${hex.slice(0, 4)}:${hex.slice(4)}`;
  }
  const halves = source.split("::");
  if (halves.length > 2) return undefined;
  const [head, tail] = halves.map((half) => (half ? half.split(":") : []));
  const missing = 8 - head.length - (tail?.length ?? 0);
  if (tail ? missing < 1 : missing !== 0) return undefined;
  const groups = [
    ...head,
    ...Array<string>(missing).fill("0"),
    ...(tail ?? []),
  ];
  if (groups.some((group) => !/^[\da-f]{1,4}$/i.test(group))) return undefined;
  return BigInt(`0x${groups.map((group) => group.padStart(4, "0")).join("")}`);
};

/** Reads an IPv4 or IPv6 address; undefined when it isn't one. */
export const parseAddress = (text: string): Address | undefined => {
  const version = text.includes(":") ? 6 : 4;
  const value = version === 6 ? parseIpv6(text) : parseIpv4(text);
  return value === undefined ? undefined : { version, value };
};

/** Lists the eight groups of an IPv6 address as numbers. */
const ipv6Groups = (value: bigint): number[] =>
  value
    .toString(16)
    .padStart(32, "0")
    .match(/.{4}/g)!
    .map((group) => parseInt(group, 16));

/** Writes all 32 digits of an IPv6 address. */
export const writeLongIpv6 = (value: bigint): string =>
  ipv6Groups(value)
    .map((group) => group.toString(16).padStart(4, "0"))
    .join(":");

/** Writes an address the usual way; IPv6 is shortened as RFC 5952 recommends. */
export const writeAddress = ({ version, value }: Address): string => {
  if (version === 4) {
    const number = Number(value);
    return [24, 16, 8, 0]
      .map((shift) => Math.floor(number / 2 ** shift) % 256)
      .join(".");
  }
  const groups = ipv6Groups(value);
  let best = { start: 0, length: 1 };
  for (let start = 0; start < 8; start++) {
    let length = 0;
    while (groups[start + length] === 0) length += 1;
    if (length > best.length) best = { start, length };
  }
  /** Writes some of the groups. */
  const write = (part: number[]) =>
    part.map((group) => group.toString(16)).join(":");
  return best.length < 2
    ? write(groups)
    : `${write(groups.slice(0, best.start))}::${write(groups.slice(best.start + best.length))}`;
};
