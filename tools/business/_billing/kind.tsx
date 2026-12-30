import { homeCurrency } from "@/lib/home-currency";

import { nextNumber } from "../_documents/draft";
import type { Conversion, DocumentKind } from "../_documents/kind";
import { loadSaved } from "../_documents/storage";
import { findBillingProblems } from "./checks";
import {
  blankFor,
  exampleFor,
  nextBilling,
  parseBilling,
  stampBilling,
} from "./draft";
import { BillingEditor } from "./editor";
import type { BillingConfig, BillingDraft } from "./types";
import { billingView } from "./view";

/** Date on the example that the server draws; the browser replaces it with today's. */
const EXAMPLE_DATE = "2026-12-29";

/** Finds the number after the last one saved for a tool, or nothing. */
export const numberAfterLast = (slug: string): string => {
  const saved = loadSaved(slug) as { number?: unknown } | undefined;
  return typeof saved?.number === "string" && saved.number
    ? nextNumber(saved.number)
    : "";
};

/** Builds the button that turns one billing document into another, e.g. an estimate into an invoice. */
export const convertBilling = (
  target: BillingConfig,
  label: string,
): Conversion<BillingDraft> => ({
  slug: target.slug,
  label,
  convert: (draft, today) =>
    stampBilling(
      target,
      {
        ...draft,
        title: "",
        number: numberAfterLast(target.slug),
        reference: draft.number,
        deposit: "",
        paid: "",
        notes: "",
        terms: "",
      },
      today,
    ),
});

/** Builds the kind for a billing document from its config. */
export const billingKind = (
  config: BillingConfig,
  conversions?: readonly Conversion<BillingDraft>[],
): DocumentKind<BillingDraft> => {
  /** The form, set up for this document. */
  const Editor: DocumentKind<BillingDraft>["Editor"] = (props) => (
    <BillingEditor config={config} {...props} />
  );

  return {
    slug: config.slug,
    noun: config.noun,
    // Search engines and the first paint get dollars; the visitor's own region follows at once.
    example: exampleFor(config, "USD", EXAMPLE_DATE),
    dateExample: (today) => exampleFor(config, homeCurrency(), today),
    start: (draft, today) =>
      stampBilling(
        config,
        {
          ...blankFor(draft.currency),
          paper: draft.paper,
          taxMode: draft.taxMode,
          taxName: draft.taxName,
        },
        today,
      ),
    next: [
      {
        label: `Next ${config.noun}`,
        build: (draft, today) => nextBilling(config, draft, today),
      },
    ],
    restore: (saved, today) => {
      const draft = parseBilling(saved, homeCurrency());
      // Only the business details were saved, by another tool: this is a new document.
      return draft && !draft.date ? stampBilling(config, draft, today) : draft;
    },
    view: (draft) => billingView(config, draft),
    copies: () => [""],
    problems: (draft) => findBillingProblems(config, draft),
    Editor,
    conversions,
  };
};
