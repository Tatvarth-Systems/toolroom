import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

import { escapeString, unescapeString, type EscapeFormat } from "./logic";

const TRICKY = `C:\\new\\"a"\t'b' $HOME \`x\` 100% ₹ 👋\nline 2 /end/`;

describe("escapeString", () => {
  it("matches the table on the page", () => {
    const text = `It's 5" \\ wide`;
    /** Escapes the example with quotes. */
    const show = (format: EscapeFormat) => escapeString(text, format, true);
    expect(show("json")).toBe(`"It's 5\\" \\\\ wide"`);
    expect(show("sql")).toBe(`'It''s 5" \\ wide'`);
    expect(show("mysql")).toBe(`'It\\'s 5" \\\\ wide'`);
    expect(show("bash")).toBe(`'It'\\''s 5" \\ wide'`);
    expect(show("powershell")).toBe(`'It''s 5" \\ wide'`);
    expect(show("csv")).toBe(`"It's 5"" \\ wide"`);
  });

  it("writes JSON and JavaScript that parse back to the same text", () => {
    const text = `${TRICKY}\u0000\u001f\u2028`;
    expect(JSON.parse(escapeString(text, "json", true))).toBe(text);
    expect(
      new Function(`return ${escapeString(text, "javascript", true)}`)(),
    ).toBe(text);
  });

  it("writes a regex that matches the text literally", () => {
    const text = "a.b*c?(d)[e]{f}|g^h$i\\j/k-l";
    const pattern = escapeString(text, "regex", false);
    expect(new RegExp(`^${pattern}$`).test(text)).toBe(true);
    expect(new RegExp(`^${pattern}$`, "u").test(text)).toBe(true);
  });

  it("writes a word the shell reads back exactly", () => {
    const echoed = execFileSync("sh", [
      "-c",
      `printf %s ${escapeString(TRICKY, "bash", true)}`,
    ]).toString();
    expect(echoed).toBe(TRICKY);
  });

  it("only quotes CSV cells that need it unless asked", () => {
    expect(escapeString("plain", "csv", false)).toBe("plain");
    expect(escapeString("a,b", "csv", false)).toBe('"a,b"');
  });
});

describe("unescapeString", () => {
  it.each([
    "json",
    "javascript",
    "python",
    "sql",
    "mysql",
    "regex",
    "bash",
    "powershell",
    "csv",
  ] as const)("round-trips %s", (format) => {
    expect(unescapeString(escapeString(TRICKY, format, true), format)).toEqual({
      ok: true,
      value: TRICKY,
    });
  });

  it("reads codes other tools write", () => {
    expect(unescapeString("\\u20b9 \\ud83d\\udc4b \\/", "json")).toEqual({
      ok: true,
      value: "₹ 👋 /",
    });
    expect(unescapeString("'\\x41\\u{1F44B}\\q'", "javascript")).toEqual({
      ok: true,
      value: "A👋q",
    });
    expect(unescapeString("\\U0001F44B\\d", "python")).toEqual({
      ok: true,
      value: "👋\\d",
    });
    expect(unescapeString(`"a \\$b \\n"c\\ d`, "bash")).toEqual({
      ok: true,
      value: "a $b \\nc d",
    });
  });

  it("follows the finer rules of each language", () => {
    expect(escapeString("it’s 'x'", "powershell", true)).toBe("'it’’s ''x'''");
    expect(unescapeString("'it’’s'", "powershell")).toMatchObject({
      value: "it’s",
    });
    expect(unescapeString("\\101\\0", "python")).toMatchObject({
      value: "A\0",
    });
    expect(unescapeString("'5\\% \\_a'", "mysql")).toMatchObject({
      value: "5\\% \\_a",
    });
    expect(unescapeString("  a\\tb ", "json")).toMatchObject({
      value: "  a\tb ",
    });
  });

  it("explains input that can't be read", () => {
    expect(unescapeString("\\q", "json")).toMatchObject({
      error: expect.stringContaining("\\q isn't allowed in JSON"),
    });
    expect(unescapeString("\\'", "json").ok).toBe(false);
    expect(unescapeString("abc\\", "javascript").ok).toBe(false);
    expect(unescapeString("\\xZ1", "javascript").ok).toBe(false);
    expect(unescapeString("'open", "bash").ok).toBe(false);
  });
});
