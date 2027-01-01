import { describe, expect, it } from "vitest";

import { SAMPLE_SVG } from "../_kit/sample-svg";
import { optimizeSvg } from "./logic";
import { changedShare, DEFAULTS, inspectSvg } from "./options";

const ACTIVE = `<svg width="24" height="24" onload="go()"><title>Hi</title><script>go()</script><path id="line" d="M1.23456 2L20 20" stroke="red"/><a href="javascript:go()"><rect width="5" height="5"/></a></svg>`;

describe("optimizeSvg", () => {
  it("makes the sample at least 60% smaller", () => {
    const { value = "" } = optimizeSvg(SAMPLE_SVG, DEFAULTS);
    expect(value.length).toBeLessThan(SAMPLE_SVG.length * 0.4);
    expect(value).toContain('viewBox="0 0 240 180"');
    expect(value).toContain("<title>Lighthouse</title>");
    expect(value).not.toMatch(/inkscape|sodipodi|metadata|<!--/);
  });

  it("follows the settings", () => {
    const { value = "" } = optimizeSvg(ACTIVE, DEFAULTS);
    expect(value).toContain("xmlns=");
    expect(value).not.toMatch(/go\(\)|id=/);
    expect(value).toContain("1.235");

    const other = optimizeSvg(ACTIVE, {
      precision: 1,
      keepTitle: false,
      keepIds: true,
      removeScripts: false,
      dropSize: true,
      pretty: true,
    }).value!;
    expect(other).toMatch(/go\(\)/);
    expect(other).toContain('id="line"');
    expect(other).toContain('viewBox="0 0 24 24"');
    expect(other).not.toMatch(/<title|<svg[^>]* width=|1\.23/);
    expect(other).toContain("\n  <");
  });

  it("keeps the icons of a sprite, which are never visible in the file itself", () => {
    const sprite = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none"><defs><symbol id="home" viewBox="0 0 24 24"><path d="M1 1h4v4z"/></symbol></defs></svg>`;
    expect(optimizeSvg(sprite, DEFAULTS).value).toContain('<symbol id="home"');
  });

  it("keeps hidden and empty parts together with their IDs", () => {
    const { value = "" } = optimizeSvg(
      `<svg viewBox="0 0 24 24"><g id="slot"/><path id="tip" style="display:none" d="M1 1h4v4z"/><path d="M1 1h4v4z"/></svg>`,
      { ...DEFAULTS, keepIds: true },
    );
    expect(value).toContain('id="slot"');
    expect(value).toContain('id="tip"');
  });

  it("drops a size in millimeters without cropping the drawing", () => {
    const { value = "" } = optimizeSvg(
      `<svg width="25.4mm" height="25.4mm"><path d="M1 1h4v4z"/></svg>`,
      { ...DEFAULTS, dropSize: true },
    );
    expect(value).toContain('viewBox="0 0 96 96"');
    expect(value).not.toMatch(/ width=|mm/);
  });

  it("says where a mistake is", () => {
    expect(optimizeSvg("<svg>\n<g></svg>", DEFAULTS).error).toMatch(
      /^Line 2, column \d+: Unexpected close tag\.$/,
    );
    expect(optimizeSvg("hello", DEFAULTS).error).toMatch(/isn't SVG/);
    expect(optimizeSvg("<svg><g>", DEFAULTS).error).toBeTruthy();
  });
});

describe("inspectSvg", () => {
  it("counts what matters", () => {
    expect(inspectSvg(ACTIVE)).toEqual({
      elements: 6,
      pictures: 0,
      scripts: 3,
      symbols: 0,
      texts: 0,
      links: 0,
    });
    expect(
      inspectSvg(
        '<svg xmlns="http://www.w3.org/2000/svg"><!-- <script> --><image href="https://a.example/b.png"/><image href="data:x"/><text fill="url(#a)">A</text></svg>',
      ),
    ).toEqual({
      elements: 4,
      pictures: 2,
      scripts: 0,
      symbols: 0,
      texts: 1,
      links: 1,
    });
  });
});

describe("changedShare", () => {
  it("ignores tiny differences and hidden colors", () => {
    expect(changedShare([10, 0, 0, 255], [20, 0, 0, 255])).toBe(0);
    expect(changedShare([255, 0, 0, 0], [0, 0, 255, 0])).toBe(0);
    expect(
      changedShare([0, 0, 0, 255, 0, 0, 0, 255], [0, 0, 0, 255, 99, 0, 0, 255]),
    ).toBe(0.5);
  });
});
