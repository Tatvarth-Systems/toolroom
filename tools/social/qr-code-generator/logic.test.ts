import { describe, expect, it } from "vitest";

import { qrGrid } from "@/lib/qr";

import {
  colourProblem,
  contactPayload,
  linkPayload,
  wifiPayload,
  type Contact,
} from "./logic";

const CONTACT: Contact = {
  first: "Asha",
  last: "Patil",
  company: "Patil; Sons, Pune",
  title: "",
  phone: "+91 98765 43210",
  email: "asha@example.com",
  website: "example.com",
  address: "12 MG Road\nPune 411001",
};
const WIFI = {
  name: "Cafe",
  password: "hot;coffee",
  security: "WPA",
  hidden: false,
} as const;

describe("linkPayload", () => {
  it("adds https only where it is missing", () => {
    expect(linkPayload(" example.com/menu ").text).toBe(
      "https://example.com/menu",
    );
    expect(linkPayload("example.com:8080").text).toBe(
      "https://example.com:8080",
    );
    expect(linkPayload("http://example.com").text).toBe("http://example.com");
    expect(linkPayload("mailto:asha@example.com").text).toBe(
      "mailto:asha@example.com",
    );
  });

  it("refuses what isn't a link", () => {
    for (const typed of [
      "menu",
      "my shop.com",
      "https://",
      "javascript:alert(1)",
    ])
      expect(linkPayload(typed).error).toBeTruthy();
    expect(linkPayload("  ")).toEqual({});
  });
});

describe("wifiPayload", () => {
  it("escapes special characters", () => {
    expect(wifiPayload(WIFI).text).toBe("WIFI:T:WPA;S:Cafe;P:hot\\;coffee;;");
    expect(
      wifiPayload({ ...WIFI, security: "nopass", hidden: true }).text,
    ).toBe("WIFI:T:nopass;S:Cafe;H:true;;");
  });

  it("asks for a password that can work", () => {
    expect(wifiPayload({ ...WIFI, password: "" }).error).toContain("password");
    expect(wifiPayload({ ...WIFI, password: "short" }).error).toContain(
      "8 to 63",
    );
    expect(wifiPayload({ ...WIFI, name: "" })).toEqual({});
  });
});

describe("contactPayload", () => {
  it("writes a card", () => {
    expect(contactPayload(CONTACT).text?.split("\r\n")).toEqual([
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Patil;Asha;;;",
      "FN:Asha Patil",
      "ORG:Patil\\; Sons\\, Pune",
      "TEL;TYPE=CELL:+919876543210",
      "EMAIL:asha@example.com",
      "URL:https://example.com",
      "ADR:;;12 MG Road\\nPune 411001;;;;",
      "END:VCARD",
    ]);
  });

  it("needs a name", () => {
    expect(
      contactPayload({ ...CONTACT, first: "", last: "", company: "" }).error,
    ).toContain("name");
  });
});

describe("colourProblem", () => {
  it("wants dark squares on a light ground", () => {
    expect(colourProblem("#000000", "#ffffff")).toBeUndefined();
    expect(colourProblem("#1d4ed8", "#ffffff")).toBeUndefined();
    expect(colourProblem("#ffffff", "#000000")).toContain("darker");
    expect(colourProblem("#facc15", "#ffffff")).toContain("too close");
  });
});

describe("the size limit in the article", () => {
  it("is 2,331 bytes with normal protection", () => {
    expect(() => qrGrid("é".repeat(1165) + "a")).not.toThrow();
    expect(() => qrGrid("é".repeat(1166))).toThrow();
  });
});
