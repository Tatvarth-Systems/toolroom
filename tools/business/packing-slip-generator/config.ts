import { readNumber } from "@/lib/money";

import { BLANK_DRAFT } from "../_documents/draft";
import { readPacking } from "../_documents/packing";
import type { DocumentConfig, DocumentDraft } from "../_documents/types";
import { config as invoice } from "../gst-invoice-generator/config";

const EXPORT_LIST = "list";

/** Adds the reminders about boxes and weights that only a packing slip needs. */
const checkPacking = (draft: DocumentDraft): string[] => {
  const problems: string[] = [];
  const { boxes, netWeight } = readPacking(draft);
  const gross = readNumber(draft.grossWeight);

  draft.lines.forEach((line, index) => {
    const name = line.description.trim() || `Item ${index + 1}`;
    if (boxes > 0 && !line.box?.trim())
      problems.push(`Add the box number of ${name}.`);
    if (readNumber(line.weight ?? "").error)
      problems.push(`Check the weight of ${name}.`);
  });
  if (gross.error) problems.push("Check the gross weight.");
  if (gross.value && gross.value < netWeight)
    problems.push(
      "The gross weight is less than the net weight. It should include the boxes and padding.",
    );
  if (draft.variant === EXPORT_LIST) {
    if (boxes === 0)
      problems.push("Number the boxes, so customs can find any item.");
    if (!gross.value || netWeight === 0)
      problems.push("Add net and gross weights. Export shipments need both.");
  }
  return problems;
};

/** Packing slips and export packing lists: what is in which box, with weights and never a price. */
export const config: DocumentConfig = {
  slug: "packing-slip-generator",
  noun: "packing slip",
  prefix: "PS",
  packing: true,
  transport: true,
  party: { section: "Customer", heading: "Packed for", word: "customer" },
  reference: {
    form: "Invoice or order (optional)",
    paper: "Invoice or order",
    date: { form: "Its date (optional)", paper: "Dated" },
  },
  counterSign: "Checked and received by",
  modes: [
    {
      value: "none",
      label: "Packing slip",
      title: "Packing Slip",
      hint: "",
      optionalGstin: true,
    },
  ],
  variants: [
    {
      value: "slip",
      label: "Packing slip, to go in the box",
      title: "Packing Slip",
      hint: "For orders within India. Boxes and weights are optional",
      prefix: "PS",
      totalLabel: "",
    },
    {
      value: EXPORT_LIST,
      label: "Packing list, for export",
      title: "Packing List",
      hint: "Goes with the export invoice. Number the boxes and give both weights",
      prefix: "PL",
      totalLabel: "",
    },
  ],
  check: checkPacking,
  example: {
    ...BLANK_DRAFT,
    mode: "none",
    variant: "slip",
    seller: invoice.example.seller,
    buyer: invoice.example.buyer,
    shipTo: "Amrit Foods godown, Gate 2\nSinnar 422103",
    number: "PS/26-27/001",
    date: "2026-12-17",
    reference: "INV/26-27/001",
    referenceDate: "2026-12-17",
    transporter: "Own vehicle, driver Suresh",
    vehicle: "MH12AB0000",
    grossWeight: "94",
    lines: [
      {
        id: "1",
        description: "Corrugated cartons, 3-ply",
        details: "12 × 10 × 8 in, flat, bundles of 50",
        code: "4819",
        quantity: "500",
        unit: "pcs",
        rate: "",
        discount: "",
        gstRate: "18",
        box: "1-5",
        weight: "80",
      },
      {
        id: "2",
        description: "Printed labels, roll",
        details: "",
        code: "4821",
        quantity: "40",
        unit: "pcs",
        rate: "",
        discount: "",
        gstRate: "18",
        box: "6",
        weight: "6.5",
      },
      {
        id: "3",
        description: "Packing tape, 48 mm",
        details: "",
        code: "3919",
        quantity: "12",
        unit: "pcs",
        rate: "",
        discount: "",
        gstRate: "18",
        box: "6",
        weight: "1.8",
      },
    ],
    notes:
      "Please count the boxes before you sign, and tell us about any shortage within 2 days.",
  },
};
