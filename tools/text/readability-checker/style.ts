import type { MarkedPart } from "../_kit/marked-text";
import { sentences, wordTokens } from "../_kit/segment";

/** Sentences longer than these many words are marked as long, and very long. */
export const LONG_SENTENCE = 25;
export const VERY_LONG_SENTENCE = 35;

const BE = "am|is|are|was|were|be|been|being|get|gets|got|gotten|getting";

/** Common irregular past participles; regular ones end in -ed. */
const IRREGULAR =
  "arisen|awoken|beaten|become|begun|bent|bitten|blown|born|borne|bought|bound|broken|brought|built|burnt|caught|chosen|dealt|done|drawn|driven|drunk|dug|eaten|fallen|fed|felt|fought|forbidden|forgiven|forgotten|found|frozen|given|gone|grown|heard|held|hidden|hung|hurt|kept|known|laid|led|left|lent|lost|made|meant|met|mistaken|overcome|overtaken|overthrown|paid|proven|quit|ridden|risen|said|seen|sent|set|shaken|shot|shown|shut|sold|sought|spent|split|spoken|spread|stolen|struck|stuck|sung|sunk|sworn|swept|taken|taught|thought|thrown|told|torn|understood|undertaken|upset|withdrawn|won|worn|written";

const PASSIVE = new RegExp(
  `\\b(?:${BE})\\s+(?:\\w+ly\\s+)?(?:\\w+ed|${IRREGULAR})\\b`,
  "i",
);

/** True when a sentence seems to use the passive voice, such as "the form was signed". */
export const looksPassive = (sentence: string): boolean =>
  PASSIVE.test(sentence);

export type SentenceLength = "ok" | "long" | "very-long";

export type SentenceCheck = {
  text: string;
  index: number;
  words: number;
  length: SentenceLength;
  passive: boolean;
};

/** Checks each sentence for length and passive voice. */
export const checkSentences = (text: string): SentenceCheck[] =>
  sentences(text).map(({ text: sentence, index }) => {
    const words = wordTokens(sentence).length;
    return {
      text: sentence,
      index,
      words,
      length:
        words > VERY_LONG_SENTENCE
          ? "very-long"
          : words > LONG_SENTENCE
            ? "long"
            : "ok",
      passive: looksPassive(sentence),
    };
  });

/** Describes why a sentence is marked, for the hover text. */
const markTitle = (check: SentenceCheck): string =>
  [
    check.length === "very-long" && `Very long sentence: ${check.words} words`,
    check.length === "long" && `Long sentence: ${check.words} words`,
    check.passive && "Possible passive voice",
  ]
    .filter(Boolean)
    .join(" · ");

/** Turns the text into marked parts: red for very long sentences, amber for long ones, orange for passive voice. */
export const sentenceParts = (
  text: string,
  checks: readonly SentenceCheck[],
): MarkedPart[] => {
  const parts: MarkedPart[] = [];
  let end = 0;
  for (const check of checks) {
    if (check.index > end) parts.push({ text: text.slice(end, check.index) });
    const lead = check.text.length - check.text.trimStart().length;
    if (lead) parts.push({ text: check.text.slice(0, lead) });
    const body = check.text.trim();
    const tail = check.text.slice(lead + body.length);
    const tone =
      check.length === "very-long"
        ? "danger"
        : check.length === "long"
          ? "warning"
          : check.passive
            ? "accent"
            : undefined;
    parts.push(
      tone ? { text: body, tone, title: markTitle(check) } : { text: body },
    );
    if (tail) parts.push({ text: tail });
    end = check.index + check.text.length;
  }
  if (end < text.length) parts.push({ text: text.slice(end) });
  return parts;
};
