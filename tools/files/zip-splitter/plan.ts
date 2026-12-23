export type Parts = {
  /** Positions of the files in each part. */
  parts: number[][];
  /** Positions of files that are larger than a part on their own. */
  tooLarge: number[];
};

/** Sorts files into as few parts as it can, or fills one part after another when the order has to stay. */
export const planParts = (
  sizes: readonly number[],
  room: number,
  keepOrder: boolean,
): Parts => {
  const tooLarge = sizes.flatMap((size, index) => (size > room ? [index] : []));
  const fitting = sizes.flatMap((size, index) =>
    size > room ? [] : [{ size, index }],
  );
  if (!keepOrder) fitting.sort((a, b) => b.size - a.size);
  const bins: { left: number; indexes: number[] }[] = [];
  for (const { size, index } of fitting) {
    const bin = keepOrder
      ? bins.slice(-1).find(({ left }) => left >= size)
      : bins.find(({ left }) => left >= size);
    if (bin) {
      bin.left -= size;
      bin.indexes.push(index);
    } else bins.push({ left: room - size, indexes: [index] });
  }
  return {
    parts: bins.map(({ indexes }) => indexes.sort((a, b) => a - b)),
    tooLarge,
  };
};
