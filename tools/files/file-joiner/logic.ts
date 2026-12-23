export type PartName = { stem: string; number: number };

export type JoinPlan = {
  /** The parts in order, by their places in the list. */
  order: number[];
  /** Suggested name of the whole file. */
  name: string;
  /** Things that would make the result wrong. */
  warnings: string[];
};

const names = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Reads the number of a part from its name, e.g. "film.mp4.002" or "film.part2.mp4". */
export const readPartName = (name: string): PartName | undefined => {
  const last = /^(.+)\.(\d{2,4})$/.exec(name);
  if (last) return { stem: last[1], number: Number(last[2]) };
  const word = /^(.+?)[._ -]?part[._ -]?(\d+)(\.[^.]+)?$/i.exec(name);
  if (word)
    return { stem: `${word[1]}${word[3] ?? ""}`, number: Number(word[2]) };
  return undefined;
};

/** Files that don't simply follow each other, and what joins them instead. */
const OTHER_WAYS: readonly (readonly [RegExp, string])[] = [
  [
    /\.(part\d+\.rar|r\d\d|z\d\d)$/i,
    "These are parts of an archive that can't be joined like this. Open them all together in the Archive Extractor.",
  ],
  [
    /\.pdf$/i,
    "PDFs that are put one behind the other show only one of them. Use Merge PDF instead.",
  ],
  [
    /\.(jpe?g|png|webp|heic|gif|mp4|mov|docx|xlsx|pptx|zip)$/i,
    "Complete files of this kind don't become one by joining: usually only one of them can be seen afterwards. This page is for the parts of one file that was split.",
  ],
];

/** Finds the order of the parts and what speaks against joining them. */
export const planJoin = (
  files: readonly { name: string; size: number }[],
): JoinPlan => {
  const parts = files.map(({ name }) => readPartName(name));
  const order = files
    .map((_, index) => index)
    .sort((a, b) => {
      const [one, two] = [parts[a], parts[b]];
      return one && two
        ? one.number - two.number || names.compare(files[a].name, files[b].name)
        : names.compare(files[a].name, files[b].name);
    });
  const warnings: string[] = [];
  const other = OTHER_WAYS.find(([pattern]) =>
    files.some(
      ({ name }, index) =>
        pattern.test(name) &&
        // "film.part2.mp4" is a part, although it ends like a film.
        (!parts[index] || /\.(rar|r\d\d|z\d\d)$/i.test(name)),
    ),
  );
  if (other && files.length > 1) warnings.push(other[1]);

  const known = parts.filter((part) => part !== undefined);
  const stem = known[0]?.stem;
  if (known.length === files.length && files.length) {
    if (new Set(known.map((part) => part.stem.toLowerCase())).size > 1)
      warnings.push("The parts seem to belong to different files.");
    const numbers = new Set(known.map(({ number }) => number));
    if (numbers.size < known.length)
      warnings.push("Some part numbers are there twice.");
    // Some programs count from 0, most from 1.
    const first = numbers.has(0) ? 0 : 1;
    const last = Math.max(...numbers);
    const missing: number[] = [];
    for (let number = first; number < last; number += 1)
      if (!numbers.has(number)) missing.push(number);
    if (missing.length)
      warnings.push(
        `Part ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? " and others are" : missing.length > 1 ? " are" : " is"} missing.`,
      );
    const sizes = order.map((index) => files[index].size);
    const odd = sizes.slice(0, -1).findIndex((size) => size !== sizes[0]);
    if (odd > 0)
      warnings.push(
        `“${files[order[odd]].name}” has another size than the first part. Its download may be incomplete.`,
      );
    else if (sizes.length > 1 && sizes.at(-1)! > sizes[0])
      warnings.push(
        "The last part is larger than the others. One of them may be incomplete.",
      );
  }
  return {
    order,
    name: stem ?? (files.length ? `joined-${files[order[0]].name}` : "joined"),
    warnings,
  };
};
