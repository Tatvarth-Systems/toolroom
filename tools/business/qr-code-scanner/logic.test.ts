import { describe, expect, it } from "vitest";

import { qrGrid } from "@/lib/qr";
import {
  contactPayload,
  wifiPayload,
} from "@/tools/business/qr-code-generator/logic";

import { readPixels } from "./decode";
import { readCode } from "./logic";

/** Paints a QR code as raw pixels, a few to each square. */
const paint = (text: string, reversed = false, unit = 4) => {
  const grid = qrGrid(text);
  const width = grid.length * unit;
  const data = new Uint8ClampedArray(width * width * 4).fill(255);
  for (let y = 0; y < width; y++)
    for (let x = 0; x < width; x++) {
      const dark = grid[Math.floor(y / unit)][Math.floor(x / unit)];
      if (dark !== reversed)
        data.fill(0, (y * width + x) * 4, (y * width + x) * 4 + 3);
    }
  return { data, width, height: width };
};

/** Shows the rows of a reading as an object. */
const rows = (text: string) =>
  Object.fromEntries(
    readCode(text).rows.map(({ label, value }) => [label, value]),
  );

describe("readPixels", () => {
  it.each([
    "https://example.com/menu",
    "नमस्ते, चहा तयार आहे ☕",
    "x".repeat(900),
  ])("reads back a generated code", (text) => {
    expect(readPixels(paint(text))).toBe(text);
  });

  it("reads light codes on a dark ground only when asked", () => {
    const picture = paint("reversed", true);
    expect(readPixels(picture)).toBe("reversed");
    expect(readPixels(picture, false)).toBeUndefined();
  });

  it("finds nothing in a blank picture", () => {
    const data = new Uint8ClampedArray(200 * 200 * 4).fill(255);
    expect(readPixels({ data, width: 200, height: 200 })).toBeUndefined();
  });
});

describe("readCode", () => {
  it("reads back Wi-Fi details with awkward characters", () => {
    const { text } = wifiPayload({
      name: 'Tea; "Stall"',
      password: "a:b;c\\d,e1",
      security: "WPA",
      hidden: true,
    });
    expect(rows(text!)).toEqual({
      Network: 'Tea; "Stall"',
      Password: "a:b;c\\d,e1",
      Security: "WPA",
    });
    expect(readCode("WIFI:T:nopass;S:Free;;").warnings).toHaveLength(1);
  });

  it("reads back a contact", () => {
    const { text } = contactPayload({
      first: "Asha",
      last: "Patil",
      company: "Patil, Sons",
      title: "Owner",
      phone: "+91 98765 43210",
      email: "asha@example.com",
      website: "example.com",
      address: "12 MG Road; Pune",
    });
    expect(rows(text!)).toEqual({
      Name: "Asha Patil",
      Company: "Patil, Sons",
      "Job title": "Owner",
      Phone: "+919876543210",
      Email: "asha@example.com",
      Website: "https://example.com",
      Address: "12 MG Road; Pune",
    });
    expect(rows("MECARD:N:Patil,Asha;TEL:123;;")).toEqual({
      Name: "Patil,Asha",
      Phone: "123",
    });
  });

  it("shows where a link really goes", () => {
    const trick = readCode("https://mybank.com@evil.example/login");
    expect(trick.rows[0].value).toBe("evil.example");
    expect(trick.warnings[0]).toContain("opens evil.example");
    expect(readCode("https://example.com").warnings).toEqual([]);
    expect(readCode("http://192.168.1.1/x").warnings).toHaveLength(2);
    expect(readCode("https://bit.ly/abc").warnings[0]).toContain("short link");
    expect(readCode("https://аpple.com").warnings[0]).toContain("alphabet");
    expect(readCode("www.example.com").open).toBe("https://www.example.com/");
  });

  it("explains a payment", () => {
    const upi = "upi://pay?pa=shop@bank&pn=Asha%20Stores&am=250&cu=INR";
    expect(rows(upi)).toEqual({
      Pays: "Asha Stores",
      "UPI ID": "shop@bank",
      Amount: "₹250",
    });
    expect(readCode(upi).open).toBeUndefined();
  });

  it("offers a button only for web links", () => {
    for (const text of [
      "javascript:alert(1)",
      "data:text/html,<b>x</b>",
      "intent://x#Intent;end",
      "just some words",
      "",
    ]) {
      expect(readCode(text).title).toBe("Text");
      expect(readCode(text).open).toBeUndefined();
    }
    expect(readCode("tel:+911234").title).toBe("Phone number");
    expect(rows("mailto:a@b.in?subject=Hi there")).toEqual({
      To: "a@b.in",
      Subject: "Hi there",
    });
    expect(rows("SMSTO:123:Hello all")).toEqual({
      To: "123",
      Message: "Hello all",
    });
  });
});
