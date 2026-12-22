import { describe, expect, it } from "vitest";

import { parseCurl } from "../_kit/curl";
import { listSecrets, TARGETS, writeCode, type Target } from "./logic";

/** Reads a command that must be valid. */
const read = (command: string) => {
  const result = parseCurl(command);
  if (!result.ok) throw new Error(result.error);
  return result.value.request;
};
/** Converts a command. */
const convert = (command: string, target: Target) =>
  writeCode(read(command), target);

const JSON_POST = `curl https://a.example/x -H 'Content-Type: application/json' -d '{"a": [1, true, null], "b-c": "₹\\n"}'`;

describe("writeCode", () => {
  it("writes fetch", () => {
    expect(convert(JSON_POST, "fetch").code)
      .toBe(`const response = await fetch("https://a.example/x", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    a: [
      1,
      true,
      null,
    ],
    "b-c": "₹\\n",
  }),
});

if (!response.ok) throw new Error(\`Request failed: \${response.status}\`);
console.log(await response.text());
`);
    expect(convert("curl https://a.example/", "fetch").code).toContain(
      'await fetch("https://a.example/");',
    );
  });

  it("leaves out what browsers forbid, but keeps it for Node.js", () => {
    const command = "curl https://a.example/ -b 'a=1' -e https://b.example";
    const browser = convert(command, "fetch");
    expect(browser.code).toContain('credentials: "include"');
    expect(browser.code).not.toContain("Referer");
    expect(browser.notes[0]).toContain("Cookie, Referer");
    expect(convert(command, "node").code).toContain('"Cookie": "a=1"');
  });

  it("keeps JSON as text when an object would change it", () => {
    for (const body of [
      '{"id": 12345678901234567890}',
      '{"a":1,"a":2}',
      '{"a":1.0}',
      "{bad",
    ])
      expect(
        convert(
          `curl https://a.example/ -H 'Content-Type: application/json' -d '${body}'`,
          "node",
        ).code,
      ).toContain(`body: ${JSON.stringify(body)}`);
  });

  it("writes Python", () => {
    const { code } = convert(JSON_POST, "python");
    expect(code).toContain(
      'requests.post(\n    "https://a.example/x",\n    json={',
    );
    expect(code).toContain("True,\n            None,");
    expect(code).not.toContain("Content-Type");
    expect(
      convert("curl https://a.example/ -d 'a=₹' -k -u me:pw", "python").code,
    ).toMatch(
      /auth=\("me", "pw"\),\n {4}data="a=₹"\.encode\(\),\n {4}verify=False/,
    );
  });

  it("writes Go and PHP", () => {
    const go = convert(
      "curl https://a.example/ -F 'f=@/p/a.txt' -F b=1 -m 5 -k",
      "go",
    ).code;
    for (const text of [
      'form.WriteField("b", "1")',
      'addFile(form, "f", "/p/a.txt", "a.txt")',
      "5000 * time.Millisecond",
      '"crypto/tls"',
    ])
      expect(go).toContain(text);
    const php = convert(
      "curl -L https://a.example/ -d \"it's\" -H 'X-A: b\\c'",
      "php",
    ).code;
    for (const text of [
      "'it\\'s'",
      "'X-A: b\\\\c'",
      "CURLOPT_FOLLOWLOCATION => true",
    ])
      expect(php).toContain(text);
  });

  it("writes something for every target and body", () => {
    for (const { value } of TARGETS)
      for (const command of [
        "curl -I https://a.example/",
        "curl -T a.bin https://a.example/",
        "curl -F a=@b https://a.example/",
        "curl -X PURGE https://a.example/",
      ])
        expect(convert(command, value).code).toContain("https://a.example/");
  });
});

describe("listSecrets", () => {
  it("names what shouldn't be shared", () => {
    expect(
      listSecrets(
        read(
          "curl 'https://a.example/?api_key=1&page=2' -H 'Authorization: Bearer x' -b 'sid=1' -u a:b",
        ),
      ),
    ).toEqual([
      "Authorization",
      "Cookie",
      "the password",
      "api_key in the address",
    ]);
    expect(listSecrets(read("curl https://a.example/ -H 'Accept: a'"))).toEqual(
      [],
    );
  });
});
