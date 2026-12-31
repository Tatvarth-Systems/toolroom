import { expect, it } from "vitest";

import { payBill, type Bill } from "./logic";

const BILL: Bill = {
  toDate: 1_200_000,
  earlier: 700_000,
  gst: 18,
  retention: 5,
  retained: 35_000,
  incomeTax: 1,
  hasGstTds: false,
  cess: "value",
  advance: 50_000,
  damages: 0,
  other: 0,
};

it("works out a bill of five lakh", () => {
  // 5,90,000 less 25,000 held, 50,000 of the advance, 5,000 tax and 5,000 cess.
  expect(payBill(BILL)).toMatchObject({
    value: 500_000,
    gst: 90_000,
    gross: 590_000,
    retention: 25_000,
    incomeTax: 5_000,
    cess: 5_000,
    net: 505_000,
  });
});

it("takes GST at source on the value before GST", () => {
  const paid = payBill({ ...BILL, hasGstTds: true });
  expect(paid.gstTds).toBe(10_000);
  expect(paid.net).toBe(495_000);
  expect(paid.returns).toBe(40_000);
});

it("can take the cess on the bill with GST", () => {
  expect(payBill({ ...BILL, cess: "gross" }).cess).toBe(5_900);
  expect(payBill({ ...BILL, cess: "none" }).cess).toBe(0);
});

it("stops holding money back at the limit", () => {
  const near = payBill({ ...BILL, retentionLimit: 50_000 });
  expect(near.retention).toBe(15_000);
  expect(near.isRetentionFull).toBe(true);
  expect(payBill({ ...BILL, retentionLimit: 20_000 }).retention).toBe(0);
  expect(payBill({ ...BILL, retentionLimit: 60_001 }).isRetentionFull).toBe(
    false,
  );
});

it("notices when a bill fills the limit exactly", () => {
  const exact = payBill({ ...BILL, retentionLimit: 1e9 });
  const full = payBill({
    ...BILL,
    retentionLimit: BILL.retained + exact.retention,
  });
  expect(full.retention).toBe(exact.retention);
  expect(full.isRetentionFull).toBe(true);
});
