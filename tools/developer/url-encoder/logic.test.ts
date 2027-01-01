import { describe, expect, it } from "vitest";

import { decodeUrl, encodeUrl, mapLines } from "./logic";

describe("encodeUrl", () => {
  it("matches the table on the page", () => {
    const text = "tea & coffee/₹50";
    expect(encodeUrl(text, "component")).toBe(
      "tea%20%26%20coffee%2F%E2%82%B950",
    );
    expect(encodeUrl(text, "url")).toBe("tea%20&%20coffee/%E2%82%B950");
    expect(encodeUrl(text, "form")).toBe("tea+%26+coffee%2F%E2%82%B950");
  });

  it("agrees with URLSearchParams for form values", () => {
    const text = "a b+c*d'(e)!~é&=%";
    expect(`q=${encodeUrl(text, "form").replace("~", "%7E")}`).toBe(
      new URLSearchParams({ q: text }).toString(),
    );
  });

  it("keeps codes and IPv6 brackets that are already in a full URL", () => {
    expect(encodeUrl("https://a.test/x%20y z?q=100%", "url")).toBe(
      "https://a.test/x%20y%20z?q=100%25",
    );
    expect(encodeUrl("http://[::1]:3000/a b", "url")).toBe(
      "http://[::1]:3000/a%20b",
    );
  });

  it("encodes RFC 3986 reserved marks only when strict", () => {
    expect(encodeUrl("it's (ok)!", "component")).toBe("it's%20(ok)!");
    expect(encodeUrl("it's (ok)!", "component", true)).toBe(
      "it%27s%20%28ok%29%21",
    );
  });

  it("survives half an emoji", () => {
    expect(encodeUrl("\ud83d", "component")).toBe("%EF%BF%BD");
    expect(encodeUrl("👋", "component")).toBe("%F0%9F%91%8B");
  });
});

describe("decodeUrl", () => {
  it("decodes, with + as a space only when asked", () => {
    expect(decodeUrl("a+b%20c", false).output).toBe("a+b c");
    expect(decodeUrl("a+b%20c%2B", true).output).toBe("a b c+");
  });

  it("keeps and lists broken codes instead of failing", () => {
    expect(decodeUrl("100% sure %E0%A4%A %41", false)).toEqual({
      output: "100% sure %E0%A4%A A",
      broken: ["% s", "%E0%A4", "%A "],
      twice: false,
    });
  });

  it("decodes the good codes next to a broken one", () => {
    expect(decodeUrl("caf%C3%A9%20%FF%FE%E2%82%B9%C3", false)).toMatchObject({
      output: "café %FF%FE₹%C3",
      broken: ["%FF%FE", "%C3"],
    });
  });

  it("still decodes a good code right after a stray percent sign", () => {
    expect(decodeUrl("%%41", false).output).toBe("%A");
  });

  it("notices double encoding", () => {
    expect(decodeUrl("a%2520b", false)).toMatchObject({
      output: "a%20b",
      twice: true,
    });
    expect(decodeUrl("a%20b", false).twice).toBe(false);
  });
});

it("works line by line when asked", () => {
  const encode = (part: string) => encodeUrl(part, "component");
  expect(mapLines("a b\nc", true, encode)).toBe("a%20b\nc");
  expect(mapLines("a b\nc", false, encode)).toBe("a%20b%0Ac");
});
