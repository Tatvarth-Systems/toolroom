import { describe, expect, it } from "vitest";

import { readUrlList } from "../_kit/urls";
import { fillRows, findUnused, mapPages } from "./logic";

/** Reads a list of addresses. */
const list = (text: string) => readUrlList(text).urls;

const OLD = list(`https://old.example/
https://old.example/index.php
https://old.example/About-Us.html
https://old.example/products/blue-cotton-shirt.php
https://old.example/shop/steel-water-bottles-1-litre
https://old.example/careers/2019/night-guard
https://old.example/p?id=77 Copper Tea Kettle`);
const NEW = list(`https://new.example/
https://new.example/about-us
https://new.example/men/shirts/blue-cotton-shirt
https://new.example/kitchen/water-bottle-steel
https://new.example/kitchen/copper-tea-kettle
https://new.example/kitchen/steel-plates
https://new.example/contact`);

describe("mapPages", () => {
  const matches = mapPages(OLD, NEW);
  const rows = fillRows(matches, {});
  /** Finds the row of an old page. */
  const row = (part: string) => rows.find(({ from }) => from.includes(part))!;

  it("finds the same path whatever its ending, capitals or domain", () => {
    expect(row("index.php")).toMatchObject({
      to: "https://new.example/",
      trust: "same",
    });
    expect(row("About-Us").to).toBe("https://new.example/about-us");
  });

  it("finds a page that moved to another folder", () => {
    expect(row("blue-cotton")).toMatchObject({
      to: "https://new.example/men/shirts/blue-cotton-shirt",
      trust: "strong",
    });
  });

  it("compares words, and asks to check a weaker match", () => {
    expect(row("bottles")).toMatchObject({
      to: "https://new.example/kitchen/water-bottle-steel",
    });
    expect(row("bottles").reason).toContain("bottle");
  });

  it("uses the title when the address says nothing", () => {
    expect(row("id=77").to).toBe(
      "https://new.example/kitchen/copper-tea-kettle",
    );
  });

  it("admits when nothing fits", () => {
    expect(row("careers")).toMatchObject({ to: "", trust: "none" });
  });

  it("skips addresses that don't change", () => {
    expect(
      mapPages(list("https://x.example/a"), list("https://x.example/a"))[0]
        .isUnchanged,
    ).toBe(true);
  });

  it("puts the visitor's choice first", () => {
    const from = "https://old.example/careers/2019/night-guard";
    const edited = fillRows(matches, {
      [from]: "https://new.example/contact",
    });
    expect(edited.find((entry) => entry.from === from)).toMatchObject({
      to: "https://new.example/contact",
      reason: "Your choice",
    });
    expect(findUnused(NEW, matches, edited)).toEqual([
      "https://new.example/kitchen/steel-plates",
    ]);
  });

  it("stays quick with large lists", () => {
    const many = (host: string) =>
      list(
        Array.from(
          { length: 5000 },
          (_, index) =>
            `https://${host}/shop/item-${index}-model-${index % 97}-color-${index % 13}`,
        ).join("\n"),
      );
    const start = performance.now();
    expect(mapPages(many("old.example"), many("new.example"))).toHaveLength(
      5000,
    );
    expect(performance.now() - start).toBeLessThan(5000);
  });
});
