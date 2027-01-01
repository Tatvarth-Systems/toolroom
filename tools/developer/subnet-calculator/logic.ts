import { BITS, parseAddress, writeAddress, type Address } from "../_kit/ip";
import { failure, success, type Result } from "../_kit/result";

export type Subnet = {
  version: 4 | 6;
  /** The address that was typed, which may lie anywhere in the network. */
  address: bigint;
  prefix: number;
  first: bigint;
  last: bigint;
};

const ONE = BigInt(1);
const TWO = BigInt(2);

/** How many addresses a prefix covers. */
export const subnetSize = (version: 4 | 6, prefix: number): bigint =>
  TWO ** BigInt(BITS[version] - prefix);

/** Builds the network around an address. */
export const makeSubnet = (
  { version, value }: Address,
  prefix: number,
): Subnet => {
  const size = subnetSize(version, prefix);
  const first = (value / size) * size;
  return { version, address: value, prefix, first, last: first + size - ONE };
};

/** Turns 24 or 255.255.255.0 into a prefix length. */
const readPrefix = (text: string, version: 4 | 6): number | undefined => {
  if (/^\d{1,3}$/.test(text))
    return Number(text) <= BITS[version] ? Number(text) : undefined;
  const mask = version === 4 ? parseAddress(text) : undefined;
  if (mask?.version !== 4) return undefined;
  const bits = mask.value.toString(2).padStart(32, "0");
  if (/^1*0*$/.test(bits)) return bits.replace(/0/g, "").length;
  // 0.0.0.255, as Cisco access lists write it.
  return /^0*1*$/.test(bits) ? bits.replace(/1/g, "").length : undefined;
};

/** Reads an address with a prefix or mask; without one, the single address is meant. */
export const parseSubnet = (input: string): Result<Subnet> => {
  const [addressText, prefixText, ...rest] = input.trim().split(/\s*\/\s*|\s+/);
  const address = parseAddress(addressText.replace(/^\[|\]$/g, ""));
  if (!address || rest.length)
    return failure(
      /(?:^|\.)0\d/.test(addressText)
        ? `${addressText} has a part with a zero in front, which programs read in different ways. Remove the zero.`
        : `"${input.trim()}" isn't an IP address. Write it like 192.168.1.0/24 or 2001:db8::/48.`,
    );
  const bits = BITS[address.version];
  const prefix =
    prefixText === undefined ? bits : readPrefix(prefixText, address.version);
  return prefix === undefined
    ? failure(
        `"${prefixText}" isn't a valid network size. Use a number from 0 to ${bits}${address.version === 4 ? ", or a mask such as 255.255.255.0" : ""}.`,
      )
    : success(makeSubnet(address, prefix));
};

/** Writes a network such as 10.0.0.0/8. */
export const writeSubnet = ({ version, first, prefix }: Subnet): string =>
  `${writeAddress({ version, value: first })}/${prefix}`;

/** The mask of an IPv4 prefix, or its opposite. */
export const writeMask = (prefix: number, wildcard = false): string => {
  const hosts = subnetSize(4, prefix) - ONE;
  return writeAddress({
    version: 4,
    value: wildcard ? hosts : TWO ** BigInt(32) - ONE - hosts,
  });
};

/** First and last address that devices can use, and how many there are. */
export const usableRange = ({
  version,
  prefix,
  first,
  last,
}: Subnet): { from: bigint; to: bigint; count: bigint } => {
  // Links between two routers (/31) and single addresses have no network and broadcast address.
  const edges = version === 4 && prefix < 31;
  const from = edges ? first + ONE : first;
  const to = edges ? last - ONE : last;
  return { from, to, count: to - from + ONE };
};

const KINDS: readonly [string, string][] = [
  ["10.0.0.0/8", "Private network"],
  ["172.16.0.0/12", "Private network"],
  ["192.168.0.0/16", "Private network"],
  ["127.0.0.0/8", "This computer (loopback)"],
  ["169.254.0.0/16", "Link-local, used when no address was assigned"],
  ["100.64.0.0/10", "Shared by internet providers (carrier-grade NAT)"],
  ["192.0.0.0/24", "Set aside for internet protocols"],
  ["192.88.99.0/24", "Former relay addresses for 6to4"],
  ["192.0.2.0/24", "Reserved for examples"],
  ["198.51.100.0/24", "Reserved for examples"],
  ["203.0.113.0/24", "Reserved for examples"],
  ["198.18.0.0/15", "Reserved for speed tests"],
  ["224.0.0.0/4", "Multicast"],
  ["240.0.0.0/4", "Reserved"],
  ["0.0.0.0/8", "This network"],
  ["::1/128", "This computer (loopback)"],
  ["::/128", "No address"],
  ["::ffff:0:0/96", "IPv4 address written as IPv6"],
  ["fe80::/10", "Link-local"],
  ["fc00::/7", "Private network (unique local)"],
  ["ff00::/8", "Multicast"],
  ["2001:db8::/32", "Reserved for examples"],
  ["3fff::/20", "Reserved for examples"],
  ["2001::/32", "Teredo, an old way to reach IPv6 over IPv4"],
  ["2001:2::/48", "Reserved for speed tests"],
  ["2002::/16", "6to4, an old way to reach IPv6 over IPv4"],
  ["64:ff9b::/96", "IPv4 addresses reached over IPv6 (NAT64)"],
  ["64:ff9b:1::/48", "NAT64 inside a network"],
  ["100::/64", "Discarded on purpose"],
  ["5f00::/16", "Segment routing inside a network"],
  ["2000::/3", "Public internet"],
];

/** Returns whether one network lies completely inside another. */
export const contains = (outer: Subnet, inner: Subnet): boolean =>
  outer.version === inner.version &&
  outer.first <= inner.first &&
  outer.last >= inner.last;

/** Says what a network is for. */
export const describeKind = (subnet: Subnet): string => {
  for (const [text, kind] of KINDS) {
    const known = parseSubnet(text);
    if (!known.ok) continue;
    if (contains(known.value, subnet)) return kind;
    if (contains(subnet, known.value) && subnet.prefix < known.value.prefix)
      return "Covers several kinds of addresses";
  }
  return subnet.version === 4 ? "Public internet" : "Reserved";
};

/** Splits a network into equal parts; returns the first ones and how many there are in all. */
export const splitSubnet = (
  { version, first }: Subnet,
  from: number,
  prefix: number,
  limit: number,
): { subnets: Subnet[]; total: bigint } => {
  const total = TWO ** BigInt(prefix - from);
  const size = subnetSize(version, prefix);
  const shown = total < BigInt(limit) ? Number(total) : limit;
  return {
    total,
    subnets: Array.from({ length: shown }, (_, index) =>
      makeSubnet({ version, value: first + size * BigInt(index) }, prefix),
    ),
  };
};

/** Finds the fewest networks that cover exactly the addresses between two others. */
export const rangeToSubnets = (
  from: Address,
  to: Address,
): Result<Subnet[]> => {
  if (from.version !== to.version)
    return failure("Both ends must be the same kind, IPv4 or IPv6.");
  if (from.value > to.value)
    return failure("The first address is higher than the last one. Swap them.");
  const { version } = from;
  const found: Subnet[] = [];
  let start = from.value;
  while (start <= to.value) {
    let prefix: number = BITS[version];
    while (prefix > 0) {
      const size = subnetSize(version, prefix - 1);
      if (start % size || start + size - ONE > to.value) break;
      prefix -= 1;
    }
    found.push(makeSubnet({ version, value: start }, prefix));
    start += subnetSize(version, prefix);
  }
  return success(found);
};

/** Reads two addresses written as a range, or undefined when the text isn't one. */
export const parseRange = (text: string): [Address, Address] | undefined => {
  const [from, to, ...rest] = text
    .trim()
    .split(/\s*[-–]\s*|\s+to\s+/)
    .map(parseAddress);
  return from && to && !rest.length ? [from, to] : undefined;
};

/** Writes a count with separators; huge ones get their power of two. */
export const writeCount = (count: bigint): string => {
  const digits = count.toString();
  if (digits.length <= 15) return count.toLocaleString("en-US");
  const bits = count.toString(2);
  return /^10*$/.test(bits)
    ? `2^${bits.length - 1} (about ${Number(count).toExponential(1).replace("e+", " × 10^")})`
    : digits;
};
