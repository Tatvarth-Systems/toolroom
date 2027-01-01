import { describe, expect, it } from "vitest";

import { PRESETS, SERVICES } from "./data";
import {
  addService,
  checkPolicy,
  exportPolicy,
  FORMATS,
  hasService,
  readPolicy,
  setSources,
  writePolicy,
} from "./logic";

/** Lists the findings for a policy as "level text". */
const check = (text: string) =>
  checkPolicy(readPolicy(text)).map(
    ({ level, text: message }) => `${level} ${message}`,
  );

describe("readPolicy", () => {
  it("reads every form it writes", () => {
    const policy = readPolicy(PRESETS.start);
    expect(writePolicy(policy)).toBe(PRESETS.start);
    for (const { value } of FORMATS.filter(
      (format) => !["next", "express", "meta"].includes(format.value),
    ))
      expect(
        writePolicy(readPolicy(exportPolicy(policy, value, true).text)),
      ).toBe(PRESETS.start);
    const meta = exportPolicy(policy, "meta", true);
    expect(meta.notes).toHaveLength(2);
    expect(writePolicy(readPolicy(meta.text))).toBe(
      PRESETS.start.replace(" frame-ancestors 'self';", ""),
    );
  });
});

describe("services", () => {
  it("keeps the rules that applied before", () => {
    const fonts = SERVICES[0];
    const policy = addService(
      readPolicy("default-src 'self'; object-src 'none'"),
      fonts,
    );
    expect(writePolicy(policy)).toBe(
      "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; object-src 'none'",
    );
    expect(hasService(policy, fonts)).toBe(true);
    expect(addService(policy, fonts)).toEqual(policy);
    expect(
      writePolicy(addService(readPolicy("default-src 'none'"), SERVICES[2])),
    ).toBe(
      "default-src 'none'; frame-src https://www.youtube.com https://www.youtube-nocookie.com",
    );
  });

  it("starts frame-src with the sources of child-src", () => {
    const policy = addService(
      readPolicy("default-src 'self'; child-src https://a.example"),
      SERVICES[2],
    );
    expect(policy.find(({ name }) => name === "frame-src")?.sources).toEqual([
      "https://a.example",
      "https://www.youtube.com",
      "https://www.youtube-nocookie.com",
    ]);
  });

  it("puts new directives in order", () => {
    expect(
      writePolicy(
        setSources(readPolicy("default-src a; img-src b"), "script-src", ["c"]),
      ),
    ).toBe("default-src a; script-src c; img-src b");
  });
});

describe("checkPolicy", () => {
  it("finds weak rules", () => {
    const found = check(
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:",
    ).join("\n");
    for (const text of [
      "'unsafe-inline'",
      "'unsafe-eval'",
      "allow https:",
      "object-src 'none'",
      "base-uri",
      "frame-ancestors",
      "form-action",
      "Without default-src",
    ])
      expect(found).toContain(text);
    expect(check("img-src *")[0]).toContain("no script-src and no default-src");
    expect(
      check("script-src 'unsafe-inline' 'nonce-abc'").join(),
    ).not.toContain("allow 'unsafe-inline'");
    expect(check("script-src 'strict-dynamic'").join()).toContain(
      "needs a nonce",
    );
  });

  it("finds mistakes", () => {
    const found = check(
      "default-src self; script-src 'self' img-src data:; style-src 'none' https://a.example; scripts-src x; default-src *; font-src a, b; plugin-types x",
    ).join("\n");
    for (const text of [
      "self needs straight single quotes",
      "no semicolon before img-src",
      "'none' has no effect",
      "scripts-src isn't a known",
      "default-src is there twice",
      "not commas",
      "plugin-types is out of date",
    ])
      expect(found).toContain(text);
  });

  it("accepts the starting policies", () => {
    expect(check(PRESETS.start)).toEqual([]);
    expect(
      check(PRESETS.api).filter((text) => text.startsWith("danger")),
    ).toEqual([]);
  });
});
