import { describe, expect, it } from "vitest";

import { buildUpiLink, isUpiId, normaliseUpiId } from "./upi";

describe("isUpiId", () => {
  it.each(["shop@okaxis", "98765.43210@ybl", "Asha-Stores_1@UPI", "ab@ptyes"])(
    "accepts %s",
    (id) => expect(isUpiId(id)).toBe(true),
  );

  it.each(["", "shop", "shop@", "@ybl", "shop@ok.com", "a b@ybl@x", "x@ybl"])(
    "rejects %j",
    (id) => expect(isUpiId(id)).toBe(false),
  );

  it("tidies spaces and capitals", () => {
    expect(normaliseUpiId(" Shop @OKAXIS ")).toBe("shop@okaxis");
  });
});

describe("buildUpiLink", () => {
  it("writes every part", () => {
    expect(
      buildUpiLink({
        id: "Asha@ybl",
        name: "Asha & Sons",
        amount: 1180.5,
        note: "Invoice INV/26-27/001",
      }),
    ).toBe(
      "upi://pay?pa=asha@ybl&pn=Asha%20%26%20Sons&am=1180.50&cu=INR&tn=Invoice%20INV%2F26-27%2F001",
    );
  });

  it("leaves the amount open when there isn't one", () => {
    expect(buildUpiLink({ id: "asha@ybl", name: "Asha", amount: 0 })).toBe(
      "upi://pay?pa=asha@ybl&pn=Asha&cu=INR",
    );
  });
});
