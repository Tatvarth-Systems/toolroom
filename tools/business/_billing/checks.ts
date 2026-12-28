import { readNumber } from "@/lib/money";

import { computeBilling, readBillingLine } from "./totals";
import type { BillingConfig, BillingDraft } from "./types";

/** Lists what is missing or doesn't fit together. These are reminders: nothing stops a download. */
export const findBillingProblems = (
  config: BillingConfig,
  draft: BillingDraft,
): string[] => {
  const problems: string[] = [];
  const { noun } = config;
  const tax = draft.taxName.trim() || "tax";
  if (!draft.seller.name.trim())
    problems.push("Add your business name, or your own name.");
  if (!draft.seller.address.trim()) problems.push("Add your address.");
  if (!draft.buyer.name.trim()) problems.push("Add the customer's name.");
  if (!draft.buyer.address.trim()) problems.push("Add the customer's address.");
  if (!draft.number.trim()) problems.push(`Add the ${noun} number.`);
  if (!draft.date) problems.push("Add the date.");
  if (draft.dueDate && draft.date && draft.dueDate < draft.date)
    problems.push(`“${config.due.paper}” is before the date of the ${noun}.`);

  if (draft.taxMode === "tax") {
    // US sellers don't usually print a sales tax permit on an invoice.
    if (!draft.taxNumber.trim() && !/sales tax/i.test(tax))
      problems.push(
        `You are charging ${tax}. Add your tax number, or choose No tax if you aren't registered.`,
      );
    if (draft.lines.every((line) => !readBillingLine(line).tax.value))
      problems.push(`Every item has 0% ${tax}. Check the rate.`);
  }
  if (draft.taxMode === "none" && /tax invoice/i.test(draft.title))
    problems.push(
      "The heading says tax invoice, but no tax is charged. Only a business registered for the tax should use that name.",
    );
  if (draft.taxMode === "reverse") {
    if (!draft.taxNumber.trim())
      problems.push("Add your tax number. A reverse charge invoice needs it.");
    if (!draft.buyerTaxNumber.trim())
      problems.push(
        "Add the customer's tax number. They need it to report the tax.",
      );
  }

  draft.lines.forEach((line, index) => {
    const name = line.description.trim() || `item ${index + 1}`;
    const read = readBillingLine(line);
    if (!line.description.trim()) problems.push(`Describe item ${index + 1}.`);
    if (read.quantity.error) problems.push(`Check the quantity of ${name}.`);
    if (read.rate.value === undefined)
      problems.push(`Add the price of ${name}.`);
    if (draft.taxMode === "tax" && (read.tax.error || read.tax2.error))
      problems.push(`Check the tax rate of ${name}.`);
  });

  const totals = computeBilling(draft);
  if (
    readNumber(
      draft.discount,
      draft.discountKind === "percent" ? { max: 100 } : {},
    ).error
  )
    problems.push("Check the discount.");
  if (config.bill) {
    if (totals.balance < 0)
      problems.push("The amount paid is more than the total.");
    if (totals.balance > 0 && !draft.howToPay.trim())
      problems.push("Say how to pay you: bank details or a payment link.");
  }
  return problems;
};
