import { describe, expect, it } from "vitest";

import { getAllTools } from "@/catalog";
import { absoluteUrl } from "@/lib/seo";

import { GET } from "./route";

describe("llms.txt", () => {
  it("lists every live tool once", async () => {
    const body = await GET().text();
    for (const tool of getAllTools()) {
      const link = `(${absoluteUrl(`/tools/${tool.slug}`)})`;
      expect(body.split(link)).toHaveLength(2);
    }
  });
});
