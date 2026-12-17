import { checkGstin } from "@/lib/gstin";
import { isUpiId } from "@/lib/upi";

import { partyState } from "./draft";
import { computeTotals, readLine } from "./totals";
import type { DocumentConfig, DocumentDraft } from "./types";
import { hidesPrices, reasonsOf } from "./view";

/** From this value, a bill to an unregistered buyer must carry their name, address and state. */
const UNREGISTERED_LIMIT = 50_000;

/**
 * Lists what is missing or wrong before the document goes out, following rules 46, 49, 53 and 55 of the
 * CGST Rules. These are reminders: nothing stops the visitor from downloading.
 */
export const findProblems = (
  config: DocumentConfig,
  draft: DocumentDraft,
): string[] => {
  const problems: string[] = [];
  const { noun } = config;
  const { word } = config.party;
  const { mode, seller, buyer, lines } = draft;
  const underGst = mode !== "none";
  const totals = computeTotals(draft, config);
  const buyerGstin = buyer.gstin.trim();

  if (!seller.name.trim()) problems.push("Add your business name.");
  if (!seller.address.trim()) problems.push("Add your address.");
  if (underGst) {
    const gstin = checkGstin(seller.gstin);
    if (!seller.gstin.trim()) {
      const plain = config.modes.find((option) => option.value === "none");
      problems.push(
        `Add your GSTIN${plain ? `, or choose “${plain.label}” if you don't have one` : ""}.`,
      );
    } else if (!gstin.valid) {
      problems.push(`Check your GSTIN. ${gstin.problem}.`);
    }
  }

  if (!draft.number.trim()) {
    problems.push(`Add the ${noun} number.`);
  } else if (
    config.statutory &&
    underGst &&
    !/^[A-Za-z0-9/-]{1,16}$/.test(draft.number.trim())
  ) {
    problems.push(
      `GST allows up to 16 characters in the ${noun} number: letters, digits, hyphens and slashes.`,
    );
  }
  if (!draft.date) problems.push("Add the date.");
  if (config.reference.required && !draft.reference.trim())
    problems.push(`Add the ${config.reference.paper.toLowerCase()} number.`);
  if (
    config.reference.required &&
    config.reference.date &&
    !draft.referenceDate
  )
    problems.push(`Add the ${config.reference.date.paper.toLowerCase()}.`);
  if (reasonsOf(config, draft) && !draft.reason)
    problems.push("Pick a reason.");

  if (buyerGstin) {
    const gstin = checkGstin(buyerGstin);
    if (!gstin.valid)
      problems.push(`Check the ${word}'s GSTIN. ${gstin.problem}.`);
  }
  const buyerNeeded =
    Boolean(buyerGstin) ||
    mode === "export" ||
    mode === "none" ||
    !config.invoice ||
    totals.taxable >= UNREGISTERED_LIMIT;
  if (!buyer.name.trim() && buyerNeeded)
    problems.push(`Add the ${word}'s name.`);
  if (
    !buyer.address.trim() &&
    underGst &&
    buyerNeeded &&
    mode !== "export" &&
    buyer.name.trim()
  ) {
    problems.push(`Add the ${word}'s address.`);
  }
  if (mode === "export") {
    if (!buyer.address.trim()) problems.push(`Add the ${word}'s address.`);
    if (!draft.country.trim())
      problems.push("Add the country the goods or services go to.");
    if (config.invoice && !draft.exportWithTax && !draft.lut.trim()) {
      problems.push("Add your LUT or bond number if you have one.");
    }
  }
  if (
    mode === "gst" &&
    !partyState(buyer) &&
    (config.issuerBuys || !draft.placeOfSupply)
  ) {
    problems.push(
      `Pick the ${word}'s state. Until then the tax is split as a sale within one state.`,
    );
  }

  const unpriced = hidesPrices(config, draft);
  lines.forEach((line, index) => {
    const name = line.description.trim() || `Item ${index + 1}`;
    const read = readLine(line);
    if (!line.description.trim()) problems.push(`Describe item ${index + 1}.`);
    if (read.quantity.error) problems.push(`Check the quantity of ${name}.`);
    if (
      !config.packing &&
      (read.rate.error || (read.rate.value === undefined && !unpriced))
    )
      problems.push(`Add the price of ${name}.`);
    if (!config.packing && read.discount.error)
      problems.push(`Check the discount on ${name}.`);
    const code = line.code.trim();
    // Sellers up to ₹5 crore may leave the code off bills to unregistered buyers (Notification 78/2020).
    if (config.statutory && (buyerGstin || mode === "export") && !code) {
      problems.push(`Add the HSN or SAC code of ${name}.`);
    } else if (code && !/^(\d{4}|\d{6}|\d{8})$/.test(code)) {
      problems.push(
        `The HSN or SAC code of ${name} should be 4, 6 or 8 digits.`,
      );
    }
  });

  if (config.payment && draft.upiId.trim() && !isUpiId(draft.upiId))
    problems.push("Check the UPI ID. It looks like name@bank.");
  if (config.payment && totals.balance < 0)
    problems.push("The amount received is more than the total.");
  return [...problems, ...(config.check?.(draft) ?? [])];
};
