import { describe, expect, it } from "vitest";

import { parseCurl, writeCurl } from "../_kit/curl";
import { cleanHar, isFailed, pickEntries, readHar, toRequest } from "./logic";

// Joined here so that scanners don't mistake the sample for a real key.
const TOKEN = ["ghp", "a1B2".repeat(9)].join("_");
const HAR = {
  log: {
    version: "1.2",
    creator: { name: "WebInspector", version: "537.36" },
    pages: [{ title: "https://a.example/?token=page-secret" }],
    entries: [
      {
        startedDateTime: "2026-12-22T10:00:01.000Z",
        time: 250,
        _resourceType: "fetch",
        timings: { blocked: -1, dns: 5, send: 1, wait: 240, receive: 4 },
        request: {
          method: "POST",
          url: "https://a.example/api/login?api_key=query-secret&page=2",
          headers: [
            { name: ":method", value: "POST" },
            { name: "Authorization", value: "Bearer header-secret-value" },
            { name: "Content-Type", value: "application/json" },
            {
              name: "Referer",
              value: "https://a.example/cb?code=referer-secret&x=1",
            },
          ],
          cookies: [{ name: "theme", value: "cookie-secret" }],
          queryString: [
            { name: "api_key", value: "query-secret" },
            { name: "page", value: "2" },
          ],
          postData: {
            mimeType: "application/json",
            text: `{"user":"asha","password":"body-secret","note":"${TOKEN}"}`,
          },
        },
        response: {
          status: 401,
          statusText: "Unauthorized",
          headers: [{ name: "set-cookie", value: "sid=setcookie-secret" }],
          content: {
            size: 20,
            mimeType: "application/json; charset=utf-8",
            text: '{"access_token": "answer-secret", "ok": false}',
          },
          _transferSize: 300,
        },
      },
      {
        startedDateTime: "2026-12-22T10:00:00.000Z",
        time: 900,
        request: { method: "GET", url: "https://a.example/", headers: [] },
        response: {
          status: 200,
          headers: [],
          content: { mimeType: "text/html", text: "aGk=", encoding: "base64" },
          bodySize: 5000,
        },
      },
      {
        startedDateTime: "2026-12-22T10:00:02.000Z",
        time: 10,
        request: { method: "GET", url: "https://b.example/x.png" },
        response: { status: 0, _error: "net::ERR_FAILED" },
      },
    ],
  },
};

/** Reads the sample. */
const read = () => {
  const har = readHar(JSON.stringify(HAR));
  if (!har.ok) throw new Error(har.error);
  return har.value;
};

describe("readHar", () => {
  it("reads entries", () => {
    const { entries, duration, creator } = read();
    expect(
      entries.map(({ name, host, kind, status, size, start }) => ({
        name,
        host,
        kind,
        status,
        size,
        start,
      })),
    ).toEqual([
      {
        name: "login",
        host: "a.example",
        kind: "api",
        status: 401,
        size: 300,
        start: 1000,
      },
      {
        name: "/",
        host: "a.example",
        kind: "document",
        status: 200,
        size: 5000,
        start: 0,
      },
      {
        name: "x.png",
        host: "b.example",
        kind: "other",
        status: 0,
        size: undefined,
        start: 2000,
      },
    ]);
    expect([duration, creator]).toEqual([2010, "WebInspector 537.36"]);
    expect(entries[0].timings[0]).toEqual({
      label: "Finding the server",
      ms: 5,
    });
    expect(entries.filter(isFailed)).toHaveLength(2);
  });

  it("explains files it can't read", () => {
    expect(readHar("{").ok).toBe(false);
    expect(readHar("null").ok).toBe(false);
    expect(readHar('{"log":{}}').ok).toBe(false);
    expect(readHar('{"log":{"entries":[null,{}]}}').ok).toBe(true);
  });

  it("filters and sorts", () => {
    const { entries } = read();
    /** Lists names for a filter. */
    const names = (filter: object) =>
      pickEntries(entries, {
        text: "",
        kind: "all",
        failedOnly: false,
        sort: "start",
        ...filter,
      }).map(({ name }) => name);
    expect(names({})).toEqual(["/", "login", "x.png"]);
    expect(names({ sort: "time" })).toEqual(["/", "login", "x.png"]);
    expect(names({ failedOnly: true, sort: "status" })).toEqual([
      "login",
      "x.png",
    ]);
    expect(names({ text: "POST 401" })).toEqual(["login"]);
    expect(names({ kind: "document" })).toEqual(["/"]);
  });

  it("writes an entry as cURL", () => {
    const command = writeCurl(toRequest(read().entries[0]), {
      shell: "bash",
      multiline: true,
    });
    const parsed = parseCurl(command);
    expect(parsed.ok && parsed.value.request).toMatchObject({
      method: "POST",
      headers: [
        ["Authorization", "Bearer header-secret-value"],
        ["Content-Type", "application/json"],
        ["Referer", "https://a.example/cb?code=referer-secret&x=1"],
      ],
    });
  });
});

describe("cleanHar", () => {
  it("removes logins inside addresses", () => {
    const { text, removed } = cleanHar(
      {
        log: {
          entries: [{ request: { url: "https://asha:pw1@a.example/x" } }],
        },
      },
      { bodies: false },
    );
    expect(text).toContain("https://[removed]@a.example/x");
    expect(removed).toBe(1);
  });

  it.each([true, false])(
    "removes every secret (bodies removed: %s)",
    (bodies) => {
      const { text, removed } = cleanHar(HAR, { bodies });
      expect(text).not.toMatch(/\w+-secret/);
      expect(text).not.toContain(TOKEN);
      expect(removed).toBeGreaterThan(8);
      expect(text).toContain("page=2");
      expect(text.includes("asha")).toBe(!bodies);
      const again = readHar(text);
      expect(again.ok && again.value.entries).toHaveLength(3);
    },
  );
});
