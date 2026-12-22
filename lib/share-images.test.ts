import type { Metadata } from "next";
import { describe, expect, it } from "vitest";

import { getActiveAudiences, getAllGroups, getAllTools } from "@/catalog";
import { categories } from "@/catalog/categories";

import {
  audienceMetadata,
  categoryMetadata,
  groupMetadata,
  pageMetadata,
  toolMetadata,
} from "./seo";
import { listShareImages } from "./share-images";

/** Returns the share image a page's metadata points to. */
const imageOf = (meta: Metadata): string =>
  (meta.openGraph?.images as { url: string }[])[0].url;

describe("listShareImages", () => {
  const images = listShareImages();

  it("draws exactly the images that pages point to", () => {
    const wanted = [
      pageMetadata({ title: "T", description: "D", path: "/about" }),
      ...getAllTools().map(toolMetadata),
      ...categories.map(categoryMetadata),
      ...getAllGroups().map(({ category, group }) =>
        groupMetadata(category, group),
      ),
      ...getActiveAudiences().map(audienceMetadata),
    ].map(imageOf);
    expect(images.map(({ path }) => path).sort()).toEqual(wanted.sort());
  });

  it("has words on every image", () => {
    expect(images.filter(({ title, subtitle }) => !title || !subtitle)).toEqual(
      [],
    );
  });
});
