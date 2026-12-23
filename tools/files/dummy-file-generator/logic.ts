export type DummyKind = "bin" | "txt" | "pdf" | "jpg" | "png" | "zip";
export type Unit = "bytes" | "KB" | "MB" | "GB";
/** Which sizes to make around a limit. */
export type Around = "exact" | "below" | "above" | "all";

export type DummyFile = { name: string; size: number };
export type DummyInput = {
  kind: DummyKind;
  files: readonly DummyFile[];
  /** Fills with zeros instead of random bytes. */
  zeros: boolean;
};

/** Bytes that a working file of each kind needs at least. */
export const SMALLEST: Readonly<Record<DummyKind, number>> = {
  bin: 0,
  txt: 0,
  zip: 130,
  pdf: 1200,
  jpg: 1000,
  png: 200,
};

const GIGABYTE = 1024 ** 3;
/** Pictures, documents and archives of more than 2 GB can't be opened by many programs. */
export const largest = (kind: DummyKind): number =>
  kind === "bin" || kind === "txt" ? 10 * GIGABYTE : 2 * GIGABYTE - 1;

/** Turns a typed size into bytes; undefined when it makes no sense. */
export const readSize = (
  text: string,
  unit: Unit,
  thousand: 1000 | 1024,
): number | undefined => {
  const clean = text.trim().replaceAll(",", "");
  if (!/^\d*\.?\d+$/.test(clean)) return undefined;
  const power = { bytes: 0, KB: 1, MB: 2, GB: 3 }[unit];
  return Math.round(Number(clean) * thousand ** power);
};

/** Lists the files to make: the exact size, one byte less, one byte more, or all three. */
export const planDummies = (
  kind: DummyKind,
  size: number,
  label: string,
  around: Around,
): DummyFile[] => {
  /** Names a file after its size. */
  const file = (step: number, word: string): DummyFile => ({
    name: `test-${label}${word}.${kind}`,
    size: size + step,
  });
  const files = {
    below: [file(-1, "-minus-1-byte")],
    exact: [file(0, "")],
    above: [file(1, "-plus-1-byte")],
  };
  return around === "all"
    ? [...files.below, ...files.exact, ...files.above]
    : files[around];
};
