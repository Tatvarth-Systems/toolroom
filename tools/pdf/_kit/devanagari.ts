/** A consonant with an optional dot below. */
const CONSONANT = "[\\u0915-\\u0939\\u0958-\\u095f]\\u093c?";
/** Consonants written as one sign, such as "pra" or "ksha". */
const CLUSTER = `${CONSONANT}(?:\\u094d${CONSONANT})*`;

/** The short i is drawn before its consonant. Stored text has it after, so one at the start of a word shows the order of the drawing. */
const DRAWN_I =
  /(?:^|[^\u0915-\u0939\u0958-\u095f\u093c])\u093f(?=[\u0915-\u0939\u0958-\u095f])/gm;

/** Whether Hindi or Marathi text has its letters in the order in which they are drawn, as many PDFs do. */
export const isVisualOrder = (text: string): boolean => {
  const drawn = text.match(DRAWN_I)?.length ?? 0;
  const all = text.match(/\u093f/g)?.length ?? 0;
  return drawn >= 2 && drawn >= all * 0.1;
};

const SHORT_I = new RegExp(`\\u093f(${CLUSTER})`, "g");
/** An r spoken before other letters is drawn as a hook above them, and follows them in the order of the drawing. */
const HOOK = new RegExp(`(${CLUSTER}[\\u093e-\\u094c]*)\\u0930\\u094d`, "g");

/** Puts letters into the order in which they are spoken and stored, so that words can be searched and edited. */
export const toLogicalOrder = (text: string): string =>
  text.replace(HOOK, "\u0930\u094d$1").replace(SHORT_I, "$1\u093f");
