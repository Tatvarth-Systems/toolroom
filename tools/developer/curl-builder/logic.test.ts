import { describe, expect, it } from "vitest";

import { writeCurl } from "../_kit/curl";
import { buildRequest, type Form } from "./logic";

const EMPTY: Form = {
  method: "GET",
  url: "https://a.example/x",
  headers: [],
  login: "none",
  user: "",
  secret: "",
  bodyType: "none",
  text: "",
  fields: [],
  follow: false,
  insecure: false,
  timeout: "",
};

/** Writes the command for a form, on one line. */
const build = (form: Partial<Form>) =>
  writeCurl(buildRequest({ ...EMPTY, ...form }).request, {
    shell: "bash",
    multiline: false,
  });
/** Returns the notes for a form. */
const notes = (form: Partial<Form>) =>
  buildRequest({ ...EMPTY, ...form }).notes.join(" ");

describe("buildRequest", () => {
  it("writes logins", () => {
    expect(build({ login: "bearer", secret: "Bearer abc" })).toBe(
      "curl https://a.example/x -H 'Authorization: Bearer abc'",
    );
    expect(build({ login: "basic", user: "me", secret: "p w" })).toBe(
      "curl https://a.example/x -u 'me:p w'",
    );
    expect(build({ login: "key", user: "X-Api-Key", secret: "1" })).toBe(
      "curl https://a.example/x -H 'X-Api-Key: 1'",
    );
  });

  it("writes every kind of body", () => {
    expect(build({ method: "POST", bodyType: "json", text: '{"a":1}' })).toBe(
      `curl https://a.example/x -H 'Content-Type: application/json' --data-raw '{"a":1}'`,
    );
    expect(
      build({
        method: "PUT",
        bodyType: "form",
        fields: [
          { key: "a b", value: "₹&" },
          { key: "", value: "x" },
        ],
      }),
    ).toBe(
      "curl https://a.example/x -X PUT -H 'Content-Type: application/x-www-form-urlencoded' --data-raw 'a+b=%E2%82%B9%26'",
    );
    expect(
      build({
        method: "POST",
        bodyType: "multipart",
        fields: [
          { key: "f", value: "@a.png" },
          { key: "t", value: "hi" },
        ],
      }),
    ).toBe("curl https://a.example/x -F 'f=@a.png' -F t=hi");
    expect(
      build({
        method: "POST",
        bodyType: "file",
        text: "a.bin",
        headers: [{ key: "content-type", value: "image/png" }],
      }),
    ).toBe(
      "curl https://a.example/x -H 'content-type: image/png' --data-binary '@a.bin'",
    );
  });

  it("completes addresses and adds options", () => {
    expect(
      build({
        url: "a.example/b c",
        follow: true,
        insecure: true,
        timeout: "5",
      }),
    ).toBe("curl 'https://a.example/b%20c' -L -k -m 5");
  });

  it("points out likely mistakes", () => {
    expect(notes({ bodyType: "json", text: "{a}" })).toMatch(
      /isn't valid.*GET/,
    );
    expect(
      notes({ login: "bearer", secret: "x", url: "http://a.example" }),
    ).toContain("unencrypted");
    expect(
      notes({
        method: "POST",
        bodyType: "multipart",
        fields: [{ key: "a", value: "" }],
        headers: [{ key: "Content-Type", value: "multipart/form-data" }],
      }),
    ).toContain("Remove");
    expect(notes({})).toBe("");
  });
});
