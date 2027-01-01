import { describe, expect, it } from "vitest";

import { parseAddress, writeAddress, writeLongIpv6 } from "../_kit/ip";
import {
  contains,
  describeKind,
  parseRange,
  parseSubnet,
  rangeToSubnets,
  splitSubnet,
  usableRange,
  writeCount,
  writeMask,
  writeSubnet,
} from "./logic";

/** Reads a network that must be valid. */
const subnet = (text: string) => {
  const result = parseSubnet(text);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};
/** Reads an address and writes it again. */
const normal = (text: string) => writeAddress(parseAddress(text)!);
/** Networks of a range as text. */
const range = (text: string) => {
  const result = rangeToSubnets(...parseRange(text)!);
  return result.ok ? result.value.map(writeSubnet) : result.error;
};

describe("addresses", () => {
  it("shortens IPv6 as RFC 5952 says", () => {
    expect(normal("2001:0DB8:0:0:1:0:0:1")).toBe("2001:db8::1:0:0:1");
    expect(normal("2001:db8:0:1:1:1:1:1")).toBe("2001:db8:0:1:1:1:1:1");
    expect(normal("0:0:0:0:0:0:0:0")).toBe("::");
    expect(normal("1::")).toBe("1::");
    expect(normal("::ffff:192.0.2.1")).toBe("::ffff:c000:201");
    expect(writeLongIpv6(parseAddress("::1")!.value)).toBe(
      "0000:0000:0000:0000:0000:0000:0000:0001",
    );
  });

  it("refuses what isn't an address", () => {
    for (const text of [
      "256.1.1.1",
      "1.2.3",
      "010.1.1.1",
      ":::",
      "1:2:3",
      "12:34:56",
      "1::2::3",
      "g::",
      "1:2:3:4:5:6:7:8::",
    ])
      expect(parseAddress(text), text).toBeUndefined();
  });
});

describe("parseSubnet", () => {
  it("reads prefixes, masks and wildcard masks", () => {
    for (const text of [
      "192.168.1.77/24",
      "192.168.1.77 255.255.255.0",
      "192.168.1.77/0.0.0.255",
    ])
      expect(writeSubnet(subnet(text))).toBe("192.168.1.0/24");
    expect(writeSubnet(subnet("2001:db8:abcd:12::1/48"))).toBe(
      "2001:db8:abcd::/48",
    );
    expect(parseSubnet("10.0.0.0/33").ok).toBe(false);
    expect(parseSubnet("10.0.0.0/255.0.255.0").ok).toBe(false);
  });

  it("finds the usable addresses", () => {
    /** Usable range as text. */
    const usable = (text: string) => {
      const { from, to, count } = usableRange(subnet(text));
      return [
        normal(writeAddress({ version: 4, value: from })),
        writeAddress({ version: 4, value: to }),
        Number(count),
      ];
    };
    expect(usable("192.168.1.0/26")).toEqual([
      "192.168.1.1",
      "192.168.1.62",
      62,
    ]);
    expect(usable("10.0.0.4/31")).toEqual(["10.0.0.4", "10.0.0.5", 2]);
    expect(usable("10.0.0.4/32")).toEqual(["10.0.0.4", "10.0.0.4", 1]);
  });

  it("writes masks", () => {
    expect(writeMask(20)).toBe("255.255.240.0");
    expect(writeMask(20, true)).toBe("0.0.15.255");
    expect(writeMask(0)).toBe("0.0.0.0");
  });

  it("names the kind of network", () => {
    expect(describeKind(subnet("172.31.0.0/16"))).toBe("Private network");
    expect(describeKind(subnet("172.32.0.0/16"))).toBe("Public internet");
    expect(describeKind(subnet("8.8.8.8"))).toBe("Public internet");
    expect(describeKind(subnet("0.0.0.0/0"))).toMatch(/several/);
    expect(describeKind(subnet("2606:4700::1111"))).toBe("Public internet");
    expect(describeKind(subnet("fd00::/8"))).toMatch(/Private/);
    expect(describeKind(subnet("192.0.0.8"))).toMatch(/protocols/);
    expect(describeKind(subnet("64:ff9b::808:808"))).toMatch(/NAT64/);
    expect(describeKind(subnet("2002:c000:204::/48"))).toMatch(/6to4/);
    expect(describeKind(subnet("2001:4860:4860::8888"))).toBe(
      "Public internet",
    );
  });
});

describe("splitting and joining", () => {
  it("splits a network", () => {
    const { subnets, total } = splitSubnet(subnet("10.0.0.0/22"), 22, 24, 3);
    expect(Number(total)).toBe(4);
    expect(subnets.map(writeSubnet)).toEqual([
      "10.0.0.0/24",
      "10.0.1.0/24",
      "10.0.2.0/24",
    ]);
  });

  it("covers a range with the fewest networks", () => {
    expect(range("192.168.0.5 - 192.168.0.20")).toEqual([
      "192.168.0.5/32",
      "192.168.0.6/31",
      "192.168.0.8/29",
      "192.168.0.16/30",
      "192.168.0.20/32",
    ]);
    expect(range("0.0.0.0-255.255.255.255")).toEqual(["0.0.0.0/0"]);
    expect(range("2001:db8:: to 2001:db8::ffff")).toEqual(["2001:db8::/112"]);
    expect(range("10.0.0.2-10.0.0.1")).toMatch(/Swap/);
  });

  it("checks what is inside", () => {
    expect(contains(subnet("10.0.0.0/8"), subnet("10.200.0.1"))).toBe(true);
    expect(contains(subnet("10.0.0.0/24"), subnet("10.0.0.0/23"))).toBe(false);
  });

  it("writes large counts", () => {
    expect(writeCount(BigInt(16777216))).toBe("16,777,216");
    expect(writeCount(BigInt(2) ** BigInt(64))).toBe(
      "2^64 (about 1.8 × 10^19)",
    );
  });
});
