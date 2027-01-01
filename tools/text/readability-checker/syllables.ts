/**
 * English syllable counting by rule, the way readability formulas are usually
 * computed in software. It is right for most everyday words; a short list
 * covers common words the rules get wrong.
 */

const EXCEPTIONS: Readonly<Record<string, number>> = {
  ago: 2,
  any: 2,
  area: 3,
  being: 2,
  beautiful: 3,
  business: 2,
  create: 2,
  created: 3,
  creates: 2,
  doing: 2,
  era: 2,
  every: 2,
  everyone: 3,
  everything: 3,
  going: 2,
  idea: 3,
  ideas: 3,
  india: 3,
  indian: 3,
  media: 3,
  poem: 2,
  poet: 2,
  quiet: 2,
  radio: 3,
  safety: 2,
  science: 2,
  seeing: 2,
  someone: 2,
  something: 2,
  sometimes: 2,
  video: 3,
  videos: 3,
  via: 2,
};

/** Estimates the number of syllables in an English word; 0 for a word with no letters. */
export const countSyllables = (word: string): number => {
  let letters = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!letters) return 0;
  const known = EXCEPTIONS[letters];
  if (known) return known;
  if (letters.length <= 3) return 1;
  // A silent final e, or -es and -ed endings that add no syllable (makes, jumped).
  // -es after s, x, z, ch, sh, c or g and -ed after t or d are spoken (boxes, pages, wanted),
  // and so is -le after a consonant (table, but not file).
  letters = letters
    .replace(
      /(?:[^laeiouysxzhcg]es|[^laeiouydt]ed|[^laeiouy]e|[aeiouy]l(?:e|es|ed)|lled)$/,
      "",
    )
    .replace(/^y/, "");
  return Math.max(1, letters.match(/[aeiouy]{1,2}/g)?.length ?? 1);
};
