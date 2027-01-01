import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

import { parseCurl, writeCurl } from "./curl";
import type { HttpRequest } from "./http-request";
import { quoteWord, splitCommand } from "./shell";

/** Reads a command that must be valid. */
const read = (text: string) => {
  const result = parseCurl(text);
  if (!result.ok) throw new Error(result.error);
  return result.value;
};
/** Splits a command that must be valid. */
const split = (text: string) => {
  const result = splitCommand(text);
  return result.ok ? result.value : result.error;
};

const AWKWARD = `it's "a" $HOME \`x\` \\ %PATH% & | é ₹ !\nnext`;

describe("splitCommand", () => {
  it("follows shell quoting", () => {
    expect(
      split(`a 'b c' "d \\"e\\" $x \\n" f\\ g '' $'h\\n\\u20b9\\'' # no\n`),
    ).toEqual(["a", "b c", 'd "e" $x \\n', "f g", "", "h\n₹'"]);
    expect(split("a \\\n  b \\\r\n c\nd")).toEqual(["a", "b", "c"]);
    expect(split("a b | jq . ")).toEqual(["a", "b"]);
    expect(split("a http://x/?a=1&b=2 && c")).toEqual([
      "a",
      "http://x/?a=1&b=2",
    ]);
    expect(split("a 'b")).toContain("never closed");
  });

  it("reads commands copied for the Command Prompt and PowerShell", () => {
    expect(
      split('curl ^"https://x/?a=1^&b=2^" ^\n  -H ^"a: \\^"b\\^" 5^%^"'),
    ).toEqual(["curl", "https://x/?a=1&b=2", "-H", 'a: "b" 5%']);
    expect(split("curl `\n  -X POST")).toEqual(["curl", "-X", "POST"]);
  });

  it("quotes so that a real shell gives the text back", () => {
    for (const text of [AWKWARD, "", "a b", "plain", "~", "*"])
      expect(
        execFileSync("bash", [
          "-c",
          `printf %s ${quoteWord(text, "bash")}`,
        ]).toString(),
      ).toBe(text);
    expect(quoteWord('{"a":1}', "cmd")).toBe('^"{\\^"a\\^":1}^"');
    expect(quoteWord("it's", "powershell")).toBe("'it''s'");
    expect(quoteWord('{"a":1}', "powershell5")).toBe(`'{\\"a\\":1}'`);
  });
});

describe("parseCurl", () => {
  it("reads headers, method and data", () => {
    expect(
      read(
        `curl -sSL -XPUT 'https://a.example/x' -H 'Accept: a/b' -H 'X-Empty;' -H "Expect:" -d a=1 --data-raw @b -A me -b 'c=1'`,
      ).request,
    ).toEqual({
      method: "PUT",
      url: "https://a.example/x",
      follow: true,
      headers: [
        ["Accept", "a/b"],
        ["X-Empty", ""],
        ["User-Agent", "me"],
        ["Cookie", "c=1"],
        ["Content-Type", "application/x-www-form-urlencoded"],
      ],
      body: { type: "text", text: "a=1&@b" },
    });
  });

  it("follows curl's rules for defaults", () => {
    expect(read("curl example.com").request).toMatchObject({
      method: "GET",
      url: "http://example.com",
    });
    expect(read("curl -I x.example").request.method).toBe("HEAD");
    expect(read("curl -T a.txt x.example").request).toMatchObject({
      method: "PUT",
      body: { type: "file", path: "a.txt" },
      headers: [],
    });
    expect(read(`curl --json '{"a":1}' x.example`).request.headers).toEqual([
      ["Content-Type", "application/json"],
      ["Accept", "application/json"],
    ]);
    expect(
      read("curl -G x.example/?a=1 -d b=2 --data-urlencode 'c=é &'").request,
    ).toMatchObject({
      method: "GET",
      url: "http://x.example/?a=1&b=2&c=%C3%A9%20%26",
    });
    expect(read("curl https://me:p%40ss@x.example/a@b").request).toMatchObject({
      url: "https://x.example/a@b",
      auth: { user: "me", password: "p@ss" },
    });
    expect(read("curl -d @body.json x.example").request.body).toEqual({
      type: "file",
      path: "body.json",
    });
  });

  it("knows which options take a value", () => {
    const { request } = read(
      "curl --post301 --rate 2/s --libcurl a.c --tlsuser me -b a=1 -b b=2 -A one -A two x.example",
    );
    expect(request.url).toBe("http://x.example");
    expect(request.headers).toEqual([
      ["Cookie", "a=1; b=2"],
      ["User-Agent", "two"],
    ]);
  });

  it("reads forms", () => {
    expect(
      read(
        "curl x.example -F 'a=b;c' -F 'f=@/p/cat.jpg;type=image/jpeg;filename=x.jpg' --form-string 'g=@h'",
      ).request.body,
    ).toEqual({
      type: "form",
      parts: [
        { name: "a", value: "b;c" },
        {
          name: "f",
          file: "/p/cat.jpg",
          type: "image/jpeg",
          filename: "x.jpg",
        },
        { name: "g", value: "@h" },
      ],
    });
  });

  it("says what it left out", () => {
    expect(
      read(
        "curl --cert a.pem -o out --digest https://x.example https://y.example",
      ).notes,
    ).toEqual([
      "--cert isn't carried over.",
      "--digest isn't carried over.",
      "There are 2 addresses. Only the first one is used.",
    ]);
    expect(parseCurl("wget x").ok).toBe(false);
    expect(parseCurl("curl -s")).toEqual({
      ok: false,
      error: "There is no address in this command.",
    });
  });
});

describe("writeCurl", () => {
  const requests: HttpRequest[] = [
    {
      method: "GET",
      url: "https://x.example/?a=1&b=[2]",
      headers: [
        ["X-A", AWKWARD.replace("\n", " ")],
        ["X-Empty", ""],
      ],
      auth: { user: "a", password: "b:c" },
      follow: true,
      insecure: true,
      timeout: 5,
      proxy: "http://p:1",
    },
    {
      method: "POST",
      url: "https://x.example/",
      headers: [["Content-Type", "application/json"]],
      body: { type: "text", text: `{"a":"${AWKWARD}"}` },
    },
    {
      method: "DELETE",
      url: "https://x.example/",
      headers: [["Content-Type", "a/b"]],
      body: { type: "file", path: "a b.json" },
    },
    {
      method: "POST",
      url: "https://x.example/",
      headers: [],
      body: {
        type: "form",
        parts: [
          { name: "a", value: "@b;c" },
          { name: "f", file: "my;file.png", type: "image/png" },
        ],
      },
    },
  ];

  it.each(["bash", "cmd"] as const)(
    "can be read back when written for %s",
    (shell) => {
      for (const request of requests)
        for (const multiline of [true, false])
          expect(
            read(writeCurl(request, { shell, multiline })).request,
          ).toEqual(request);
    },
  );

  it("writes short commands", () => {
    expect(
      writeCurl(
        { method: "HEAD", url: "https://x.example/", headers: [] },
        { shell: "powershell", multiline: false, extra: ["-s", "-o out.txt"] },
      ),
    ).toBe("curl.exe https://x.example/ -I -s -o out.txt");
  });
});
