import { expect, it } from "vitest";

import { findSecrets, maskSecrets } from "./secrets";

it("hides both forms of GitHub app tokens completely", () => {
  const jwt = ["eyJhbGciOiJSUzI1NiJ9", "eyJpc3MiOiIxMjM0NSJ9", "c2lnbmF0dXJl"];
  const token = `ghs_12345_${jwt.join(".")}`;
  expect(maskSecrets(`a ${token} b`, "***")).toBe("a *** b");
  expect(findSecrets(`ghs_${"a1B2".repeat(9)}`)).toEqual(["GitHub token"]);
});
