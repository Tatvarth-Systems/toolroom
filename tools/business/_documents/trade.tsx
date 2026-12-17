import { parseDay, toIsoDate } from "@/lib/dates";

import { findProblems } from "./checks";
import {
  BLANK_DRAFT,
  firstNumber,
  nextNumber,
  parseDraft,
  startNext,
} from "./draft";
import { DocumentEditor } from "./editor";
import type { Conversion, DocumentKind } from "./kind";
import { loadSaved } from "./storage";
import type { DocumentConfig, DocumentDraft } from "./types";
import { buildView, copyLabels, modeOf, reasonsOf, variantOf } from "./view";

/** How long before today the example's earlier document is dated. */
const EXAMPLE_REFERENCE_DAYS = 20;

/** Moves a date by some days; both are YYYY-MM-DD. */
const shiftDays = (iso: string, days: number): string =>
  toIsoDate((parseDay(iso) ?? 0) + days);

/** Dates and numbers a new document, setting the second date only where that document wants one. */
const stamp = (
  config: DocumentConfig,
  draft: DocumentDraft,
  today: string,
): DocumentDraft => ({
  ...draft,
  date: today,
  dueDate: config.due?.prefill ? shiftDays(today, config.due.days) : "",
  number:
    draft.number ||
    firstNumber(variantOf(config, draft)?.prefix ?? config.prefix, today),
});

/**
 * Makes the conversion from one item-based document to another, pointing back at the original.
 * `adjust` changes what shouldn't carry over as it is.
 */
export const convertTo = (
  target: DocumentConfig,
  label: string,
  adjust: (draft: DocumentDraft) => Partial<DocumentDraft> = () => ({}),
): Conversion<DocumentDraft> => ({
  slug: target.slug,
  label,
  convert: (draft, today) => {
    const last = parseDraft(loadSaved(target.slug))?.number;
    return stamp(
      target,
      {
        ...BLANK_DRAFT,
        ...draft,
        mode: modeOf(target, draft).value,
        variant: "",
        number: last ? nextNumber(last) : "",
        reference: draft.number,
        referenceDate: draft.date,
        reason: "",
        received: "",
        advance: "",
        notes: "",
        terms: "",
        copies: "single",
        ...adjust(draft),
      },
      today,
    );
  },
});

/** Builds the kind for a document that lists items, from its config. */
export const tradeKind = (
  config: DocumentConfig,
  conversions?: readonly Conversion<DocumentDraft>[],
): DocumentKind<DocumentDraft> => {
  /** The form, set up for this document. */
  const Editor: DocumentKind<DocumentDraft>["Editor"] = (props) => (
    <DocumentEditor config={config} {...props} />
  );

  return {
    slug: config.slug,
    noun: config.noun,
    example: config.example,
    dateExample: (today) => ({
      ...config.example,
      date: today,
      dueDate: config.due ? shiftDays(today, config.due.days) : "",
      referenceDate:
        config.example.referenceDate &&
        shiftDays(today, -EXAMPLE_REFERENCE_DAYS),
      number: firstNumber(config.prefix, today),
    }),
    // Keeps a kind of document the visitor picked, but not one that only the example uses.
    start: (draft, today) =>
      stamp(
        config,
        {
          ...BLANK_DRAFT,
          mode:
            draft.mode === config.example.mode
              ? config.modes[0].value
              : draft.mode,
          variant: draft.variant,
        },
        today,
      ),
    next: [
      {
        label: `Next ${config.noun}`,
        build: (draft, today) => stamp(config, startNext(draft, today), today),
      },
    ],
    restore: (saved, today) => {
      const parsed = parseDraft(saved);
      if (!parsed) return undefined;
      const draft = {
        ...parsed,
        mode: modeOf(config, parsed).value,
        variant: variantOf(config, parsed)?.value ?? "",
        reason: reasonsOf(config, parsed)?.includes(parsed.reason)
          ? parsed.reason
          : "",
      };
      // Only the business details were saved, by another tool: this is a new document.
      return draft.date ? draft : stamp(config, draft, today);
    },
    view: (draft) => buildView(config, draft),
    copies: (draft) => copyLabels(config, draft),
    problems: (draft) => findProblems(config, draft),
    Editor,
    conversions,
  };
};
